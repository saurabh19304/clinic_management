const axios = require('axios');

async function test() {
  try {
    const base = 'https://staging-api.welldonehealth.in/apiV1/vaccination';
    console.log('--- Testing /vaccines/ on staging ---');
    const vacRes = await axios.get(`${base}/vaccines/`);
    console.log('Vaccines count:', vacRes.data?.data?.length);
    console.log('Sample vaccine:', JSON.stringify(vacRes.data?.data?.[0], null, 2));

    console.log('\n--- Testing /brands/ on staging ---');
    const brandsRes = await axios.get(`${base}/brands/`);
    console.log('Brands count:', brandsRes.data?.data?.length || brandsRes.data?.count);
    console.log('Sample brands:', JSON.stringify((brandsRes.data?.data || []).slice(0, 4), null, 2));

    console.log('\n--- Testing /manufacturers/ on staging ---');
    const mfrRes = await axios.get(`${base}/manufacturers/`);
    console.log('Manufacturers count:', mfrRes.data?.data?.length);
    console.log('Sample manufacturer:', JSON.stringify(mfrRes.data?.data?.[0], null, 2));

    console.log('\n--- Testing /vaccines/autofill/?search=BCG on staging ---');
    const af = await axios.get(`${base}/vaccines/autofill/?search=BCG`);
    console.log('Autofill BCG:', JSON.stringify(af.data, null, 2));
  } catch (err) {
    console.error('Error:', err.message, err.response?.data || '');
  }
}

test();
