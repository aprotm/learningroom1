async function checkFonts() {
  try {
    const res = await fetch('http://localhost:3000/_next/static/chunks/%5Broot-of-the-server%5D__1ja6aon._.css');
    const css = await res.text();
    const fonts = [...css.matchAll(/url\(([^)]+)\)/g)].map(m => m[1].replace(/['"]/g, ''));
    console.log('Total fonts found in CSS:', fonts.length);
    console.log('Unique fonts:', [...new Set(fonts)].slice(0, 10));

    for (const f of [...new Set(fonts)].slice(0, 5)) {
      let u = f;
      if (u.startsWith('/')) u = 'http://localhost:3000' + u;
      const fRes = await fetch(u);
      console.log(u, '-> Status:', fRes.status, 'ContentType:', fRes.headers.get('content-type'));
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
}

checkFonts();
