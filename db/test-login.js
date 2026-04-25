require('dotenv').config();

fetch('http://localhost:3000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'admin@reddyfarms.com', password: 'admin123' })
})
.then(r => r.json())
.then(d => console.log('Login result:', JSON.stringify(d, null, 2)))
.catch(e => console.log('Error:', e.message));
