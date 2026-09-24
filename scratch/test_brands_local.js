const axios = require('axios');

async function test() {
  try {
    const base = 'http://localhost:3000/apiV1/vaccination';
    console.log('--- Testing /brands/ via localhost:3000 ---');
    const brandsRes = await axios.get(`${base}/brands/`);
    console.log('Brands status:', brandsRes.data?.status);
    console.log('Brands count:', brandsRes.data?.data?.length || brandsRes.data?.count);
    console.log('Sample brands:', JSON.stringify((brandsRes.data?.data || []).slice(0, 5), null, 2));

    console.log('\n--- Testing /brands/?vaccine=24 ---');
    const b24 = await axios.get(`${base}/brands/?vaccine=24`);
    console.log('Brands for vaccine 24:', JSON.stringify(b24.data, null, 2));

    console.log('\n--- Testing /brands/?vaccine=5 ---');
    const b5 = await axios.get(`${base}/brands/?vaccine=5`);
    console.log('Brands for vaccine 5:', JSON.stringify(b5.data, null, 2));

    console.log('\n--- Testing /vaccines/autofill/?search=BCG ---');
    const af = await axios.get(`${base}/vaccines/autofill/?search=BCG`);
    console.log('Autofill BCG:', JSON.stringify(af.data, null, 2));
  } catch (err) {
    console.error('Error:', err.message, err.response?.data || '');
  }
}

test();
