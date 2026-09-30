const { SignJWT } = require('jose');
const fs = require('fs');

async function getAdminCookie() {
  const secret = new TextEncoder().encode("hsa_super_secret_enterprise_anti_hack_key_2026_x99");
  const token = await new SignJWT({
    id: "admin-1",
    email: "admin@hsa.edu.vn",
    role: "admin",
    name: "Quản Trị Viên"
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(secret);
  return token;
}

getAdminCookie().then(token => {
  console.log('Admin Token:', token);
  fs.writeFileSync('E:/testcapture/admin_token.txt', token);
});
