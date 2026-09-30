async function main() {
  const r = await fetch('http://localhost:3000/exam/dinh-luong-01');
  const t = await r.text();
  const match = t.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (match) {
    const data = JSON.parse(match[1]);
    console.log("PROPS:", JSON.stringify(data.props, null, 2));
  } else {
    console.log("NO NEXT DATA FOUND, Status:", r.status, t.slice(0, 500));
  }
}
main();
