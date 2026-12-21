import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const temp=fs.mkdtempSync(path.join(os.tmpdir(),'nexthorizon-directory-'));
process.env.DATA_DIR=path.join(temp,'data');
process.env.PLATFORM_DATA_FILE=path.join(temp,'platforms.json');
delete process.env.DIRECTORY_API_URL;
delete process.env.DIRECTORY_SERVICE_TOKEN;
const initial={schemaVersion:1,platforms:[{id:'existing-one',name:'Existing One',url:'https://example.org',kind:'job-board',audience:'worker',description:'Existing test platform',countries:[],availabilityStatus:'needs-review',lastVerified:null}]};
fs.writeFileSync(process.env.PLATFORM_DATA_FILE,JSON.stringify(initial));
const directory=await import('../src/platform-directory.js?test='+Date.now());

test('local development storage supports reviewed submissions and approvals',async()=>{
 assert.equal(directory.storageMode(),'local-json');
 assert.equal((await directory.listPublic()).length,1);
 const submitted=await directory.submit({name:'New Test Platform',url:'https://new-example.org',kind:'job-board',audience:'worker',description:'A test platform for the directory review process.'});
 assert.equal(submitted.ok,true);
 assert.equal((await directory.listPending()).length,1);
 const pending=(await directory.listPending())[0];
 assert.equal((await directory.approve(pending.id)).ok,true);
 const platforms=await directory.listAdmin();
 assert.equal(platforms.length,2);
 const added=platforms.find(p=>p.name==='New Test Platform');
 assert.equal(added.availabilityStatus,'needs-review');
 assert.deepEqual(added.countries,[]);
});

test('confirmed eligibility requires countries, date and HTTPS evidence',async()=>{
 const p=(await directory.listAdmin()).find(x=>x.name==='New Test Platform');
 const invalid=await directory.updatePlatform(p.id,{availabilityStatus:'confirmed'});
 assert.equal(invalid.ok,false);
 const valid=await directory.updatePlatform(p.id,{availabilityStatus:'confirmed',countries:['KE'],lastVerified:new Date().toISOString().slice(0,10),verificationSource:'https://new-example.org/eligibility'});
 assert.equal(valid.ok,true);
 assert.deepEqual(valid.platform.countries,['KE']);
});

test('link reports can be reviewed and aggregate analytics are available',async()=>{
 const p=(await directory.listAdmin()).find(x=>x.name==='New Test Platform');
 assert.equal((await directory.submitLinkReport({platformId:p.id,reason:'broken-link',details:'Test report'})).ok,true);
 assert.equal((await directory.listReports()).length,1);
 const report=(await directory.listReports())[0];
 assert.equal((await directory.resolveReport(report.id,'resolved')).ok,true);
 assert.equal((await directory.listReports()).length,0);
 const stats=await directory.analytics();
 assert.equal(stats.total,2);
 assert.equal(stats.openReports,0);
});

test.after(()=>fs.rmSync(temp,{recursive:true,force:true}));
