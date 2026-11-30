import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const ADMIN_EMAIL = "sahidkhanmewati02@gmail.com";
const cfg = window.SK_SUPABASE_CONFIG || {};
const configured = /^https:\/\//.test(cfg.url || "") && !!cfg.anonKey && !String(cfg.anonKey).startsWith("PASTE_");
const $ = (id) => document.getElementById(id);
const loginPanel = $("loginPanel"), dashboard = $("dashboard");
const configNotice = $("configNotice");
let supabase = null;

if (!configured) {
  configNotice.classList.remove("admin-hidden");
  $("loginForm").addEventListener("submit", e => { e.preventDefault(); $("loginMessage").textContent = "Please configure the Supabase Project URL and publishable key first."; });
} else {
  supabase = createClient(cfg.url, cfg.anonKey);
  $("loginForm").addEventListener("submit", signIn);
  $("signOut").addEventListener("click", signOut);
  $("postForm").addEventListener("submit", savePost);
  $("resetPost").addEventListener("click", resetForm);
  $("refreshPosts").addEventListener("click", loadPosts);
  supabase.auth.onAuthStateChange((_event, session) => {
    if (session) showDashboard(session.user);
    else showLogin();
  });
  checkSession();
}

function showLogin() { loginPanel.classList.remove("admin-hidden"); dashboard.classList.add("admin-hidden"); }
async function checkSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) return showLogin();
  if ((data.session.user.email || "").toLowerCase() !== ADMIN_EMAIL) {
    await supabase.auth.signOut();
    $("loginMessage").textContent = "This account is not authorised for the Super Admin dashboard.";
    return showLogin();
  }
  showDashboard(data.session.user);
}
async function signIn(event) {
  event.preventDefault();
  $("loginMessage").textContent = "Signing in…";
  const email = $("adminEmail").value.trim().toLowerCase();
  if (email !== ADMIN_EMAIL) { $("loginMessage").textContent = "Only the authorised Super Admin email can sign in here."; return; }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: $("adminPassword").value });
  if (error) { $("loginMessage").textContent = error.message; return; }
  $("adminPassword").value = "";
  showDashboard(data.user);
}
async function signOut() { await supabase.auth.signOut(); showLogin(); }
function showDashboard(user) {
  if ((user.email || "").toLowerCase() !== ADMIN_EMAIL) { showLogin(); return; }
  loginPanel.classList.add("admin-hidden"); dashboard.classList.remove("admin-hidden");
  $("signedInAs").textContent = "Signed in as " + user.email;
  loadPosts();
}
function setMessage(id, text) { $(id).textContent = text; }
function resetForm() {
  $("postForm").reset(); $("postId").value = ""; $("formHeading").textContent = "CREATE POST";
  $("savePost").textContent = "Save post"; $("imageFile").value = "";
}
function val(id) { return $(id).value.trim(); }
async function savePost(event) {
  event.preventDefault();
  setMessage("postMessage", "Saving…");
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user || (userData.user.email || "").toLowerCase() !== ADMIN_EMAIL) { setMessage("postMessage", "Admin session expired. Sign in again."); return; }
  let imageUrl = val("imageUrl") || null;
  const file = $("imageFile").files[0];
  if (file) {
    const allowed = ["image/jpeg","image/png","image/webp","image/gif"];
    if (!allowed.includes(file.type) || file.size > 25 * 1024 * 1024) { setMessage("postMessage", "Choose JPG, PNG, WebP or GIF up to 25 MB."); return; }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = "posts/" + Date.now() + "-" + safeName;
    const { error: uploadError } = await supabase.storage.from("site-media").upload(path, file, { upsert: false, contentType: file.type });
    if (uploadError) { setMessage("postMessage", "Photo upload failed: " + uploadError.message); return; }
    imageUrl = supabase.storage.from("site-media").getPublicUrl(path).data.publicUrl;
  }
  const dateValue = val("matchDate");
  const payload = {
    title: val("postTitle"), content: val("postContent"), post_type: val("postType"),
    status: val("postStatus"), image_url: imageUrl, video_url: val("videoUrl") || null,
    youtube_url: val("youtubeUrl") || null, match_date: dateValue ? new Date(dateValue).toISOString() : null,
    map: val("postMap") || null, mode: val("postMode") || null,
    entry_fee: val("entryFee") === "" ? null : Number(val("entryFee")),
    prize: val("postPrize") || null, result: val("postResult") || null,
    updated_at: new Date().toISOString()
  };
  let result;
  if (val("postId")) result = await supabase.from("site_posts").update(payload).eq("id", val("postId"));
  else result = await supabase.from("site_posts").insert({ ...payload, created_by: userData.user.id });
  if (result.error) { setMessage("postMessage", "Save failed: " + result.error.message); return; }
  setMessage("postMessage", "Post saved successfully.");
  resetForm(); loadPosts();
}
async function loadPosts() {
  $("postsList").textContent = "Loading posts…";
  const { data, error } = await supabase.from("site_posts").select("id,title,post_type,status,created_at,match_date,map,mode,entry_fee,prize,result,image_url,video_url,youtube_url,content").order("created_at", { ascending: false });
  if (error) { $("postsList").textContent = "Could not load posts: " + error.message; return; }
  $("postsList").replaceChildren();
  if (!data.length) { $("postsList").textContent = "No posts yet. Create your first post above."; return; }
  data.forEach(post => {
    const row = document.createElement("div"); row.className = "admin-post";
    const info = document.createElement("div");
    const title = document.createElement("strong"); title.textContent = post.title;
    const meta = document.createElement("p"); meta.textContent = post.post_type + " • " + post.status + (post.match_date ? " • " + new Date(post.match_date).toLocaleString() : "");
    info.append(title, meta);
    const actions = document.createElement("div"); actions.className = "admin-actions";
    const edit = document.createElement("button"); edit.className = "btn outline"; edit.type = "button"; edit.textContent = "Edit"; edit.addEventListener("click", () => editPost(post));
    const remove = document.createElement("button"); remove.className = "btn outline"; remove.type = "button"; remove.textContent = "Delete"; remove.addEventListener("click", () => deletePost(post));
    actions.append(edit, remove); row.append(info, actions); $("postsList").append(row);
  });
}
function editPost(p) {
  $("postId").value = p.id; $("postType").value = p.post_type; $("postStatus").value = p.status;
  $("postTitle").value = p.title || ""; $("postContent").value = p.content || "";
  $("matchDate").value = p.match_date ? new Date(p.match_date).toISOString().slice(0,16) : "";
  $("postMap").value = p.map || ""; $("postMode").value = p.mode || "";
  $("entryFee").value = p.entry_fee ?? ""; $("postPrize").value = p.prize || "";
  $("postResult").value = p.result || ""; $("imageUrl").value = p.image_url || "";
  $("videoUrl").value = p.video_url || ""; $("youtubeUrl").value = p.youtube_url || "";
  $("imageFile").value = ""; $("formHeading").textContent = "EDIT POST";
  $("savePost").textContent = "Update post"; $("postForm").scrollIntoView({ behavior: "smooth", block: "start" });
}
async function deletePost(post) {
  if (!confirm("Delete this post permanently?")) return;
  const { error } = await supabase.from("site_posts").delete().eq("id", post.id);
  if (error) { setMessage("postMessage", "Delete failed: " + error.message); return; }
  setMessage("postMessage", "Post deleted."); loadPosts();
}
