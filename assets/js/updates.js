import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const cfg = window.SK_SUPABASE_CONFIG || {};
const root = document.getElementById("livePosts");
const ready = /^https:\/\//.test(cfg.url || "") && !!cfg.anonKey && !String(cfg.anonKey).startsWith("PASTE_");
if (root && ready) {
  const client = createClient(cfg.url, cfg.anonKey);
  load();
  async function load() {
    const { data, error } = await client.from("site_posts")
      .select("id,title,content,post_type,image_url,video_url,youtube_url,match_date,map,mode,entry_fee,prize,result,created_at")
      .eq("status", "published").order("created_at", { ascending: false });
    root.replaceChildren();
    if (error) { root.textContent = "Updates are temporarily unavailable."; return; }
    if (!data.length) { root.textContent = "No published updates yet. Please check again soon."; return; }
    data.forEach(post => {
      const card = document.createElement("article"); card.className = "card";
      const type = document.createElement("div"); type.className = "eyebrow"; type.textContent = post.post_type === "match" ? "MATCH UPDATE" : "ANNOUNCEMENT";
      const title = document.createElement("h2"); title.textContent = post.title;
      const details = document.createElement("p"); details.textContent = post.content || "";
      card.append(type,title);
      if (post.image_url) { const img = document.createElement("img"); img.src = post.image_url; img.alt = post.title; img.loading = "lazy"; img.style.cssText = "width:100%;max-height:360px;object-fit:cover;border-radius:9px;margin:12px 0"; card.append(img); }
      card.append(details);
      const facts = [];
      if (post.match_date) facts.push("Start: " + new Date(post.match_date).toLocaleString());
      if (post.map) facts.push("Map: " + post.map);
      if (post.mode) facts.push("Mode: " + post.mode);
      if (post.entry_fee !== null) facts.push("Entry: ₹" + post.entry_fee);
      if (post.prize) facts.push("Prize: " + post.prize);
      if (post.result) facts.push("Result: " + post.result);
      if (facts.length) { const meta = document.createElement("p"); meta.className = "muted"; meta.textContent = facts.join(" • "); card.append(meta); }
      for (const [label,url] of [["Open video",post.video_url],["Watch on YouTube",post.youtube_url]]) {
        if (url) { const a = document.createElement("a"); a.className = "btn outline"; a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = label + " ↗"; a.style.marginRight = "8px"; card.append(a); }
      }
      root.append(card);
    });
  }
}
