const assert = require('node:assert/strict');
const { randomInt, randomBytes } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const local = process.argv[2] !== '--azure';
const base = local ? 'http://127.0.0.1:5502' :
  'https://app-sangabriel-dev-c5fybrcwb7ebhwgb.chilecentral-01.azurewebsites.net';
const file = path.resolve(__dirname,'../..',local ? '.env.demo.local.json' : '.env.azure.app.json');
const settings = JSON.parse(fs.readFileSync(file,'utf8'));
let passed = 0;

async function call(label,route,expected,options = {}) {
  const {method='GET',token,data} = options;
  const headers = { ...(token ? {authorization:`Bearer ${token}`} : {}),
    ...(data !== undefined ? {'content-type':'application/json'} : {}) };
  const response = await fetch(`${base}/api${route}`, {
    method, headers, body: data === undefined ? undefined : JSON.stringify(data),
    signal: AbortSignal.timeout(15000)
  });
  assert.ok([expected].flat().includes(response.status), `${label}: HTTP ${response.status}, esperado ${expected}`);
  passed++;
  console.log(`OK ${response.status} ${label}`);
  return response.status === 204 ? null : response.json();
}

async function main() {
  const suffix = randomBytes(5).toString('hex');
  const password = randomBytes(18).toString('hex');
  const patient = { name:'Paciente ficticio', email:`paciente-${suffix}@example.invalid`, password,
    dni:String(randomInt(10000000,90000000)) };
  const doctor = { name:'Médico ficticio', email:`medico-${suffix}@example.invalid`, password,
    specialization:`Medicina general ${suffix}` };
  await call('salud','/health',200);
  await call('API sin sesión','/appointments',401);
  await call('login inválido','/auth/login',401,{method:'POST',data:{email:patient.email,password}});
  const {data:admin} = await call('login administración','/auth/login',200,{
    method:'POST',data:{email:settings.DEMO_ADMIN_EMAIL,password:settings.DEMO_ADMIN_PASSWORD}
  });
  await call('privilegio rechazado en registro','/auth/register',403,{
    method:'POST',data:{...patient,role:'admin'}
  });
  const {data:patientOne} = await call('registro paciente','/auth/register',201,{method:'POST',data:patient});
  await call('DNI duplicado','/auth/register',409,{
    method:'POST',data:{...patient,email:`duplicado-${suffix}@example.invalid`}
  });
  const {data:other} = await call('registro paciente alterno','/auth/register',201,{
    method:'POST',data:{...patient,email:`alterno-${suffix}@example.invalid`,dni:String(randomInt(90000001,99999999))}
  });
  await call('directorio denegado a paciente','/patients',403,{token:patientOne.token});
  const found = await call('consulta de paciente por DNI','/patients?q='+patient.dni,200,{token:admin.token});
  assert.equal(found.data.length,1);
  const patientId = found.data[0].id;
  await call('edición administrativa del paciente','/patients/'+patientId,200,{
    method:'PUT',token:admin.token,data:{name:'Paciente ficticio actualizado'}
  });
  await call('alta especialidad','/doctors/specialties',201,{
    method:'POST',token:admin.token,data:{name:doctor.specialization,department:'Consulta externa'}
  });
  const {data:provider} = await call('alta médico','/doctors',201,{method:'POST',token:admin.token,data:doctor});
  const {data:providerOther} = await call('alta médico alterno','/doctors',201,{
    method:'POST',token:admin.token,data:{...doctor,email:`medico-alterno-${suffix}@example.invalid`}
  });
  assert.notEqual(provider.id,providerOther.id);
  await call('listado de médicos','/doctors',200);
  const {data:physician} = await call('login médico','/auth/login',200,{
    method:'POST',data:{email:doctor.email,password}
  });
  const {data:physicianOther} = await call('login médico alterno','/auth/login',200,{
    method:'POST',data:{email:`medico-alterno-${suffix}@example.invalid`,password}
  });
  const date = new Date(Date.now()+3*86400000).toISOString().slice(0,10);
  const slot = {doctor_id:provider.id,appointment_date:date,appointment_time:'10:00',reason:'Consulta de prueba'};
  const [first,second] = await Promise.all([1,2].map(n => call('concurrencia '+n,'/appointments',[201,409],{
    method:'POST',token:patientOne.token,data:slot
  })));
  assert.equal([first,second].filter(item => item.data).length,1);
  const appointmentId = (first.data || second.data).id;
  const route = '/appointments/'+appointmentId;
  await call('cita ajena denegada',''+route,404,{token:other.token});
  await call('edición de cita ajena denegada',route,404,{method:'PUT',token:other.token,data:{status:'cancelled'}});
  await call('cita reprogramada',route,200,{method:'PUT',token:admin.token,data:{
    status:'confirmed',appointment_date:date,appointment_time:'11:00'
  }});
  const updated = await call('lectura de cita asignada',route,200,{token:physician.token});
  assert.equal(updated.data.appointment_time,'11:00:00');
  const care = {appointment_id:appointmentId,patient_id:patientId,diagnosis:'Diagnóstico ficticio',notes:'Observación de prueba'};
  await call('médico ajeno no registra atención','/medical-records',404,{method:'POST',token:physicianOther.token,data:care});
  const {data:record} = await call('registro de atención','/medical-records',201,{method:'POST',token:physician.token,data:care});
  await call('atención duplicada','/medical-records',409,{method:'POST',token:physician.token,data:care});
  const recordRoute = '/medical-records/'+record.id;
  await call('historial ajeno denegado',recordRoute,404,{token:other.token});
  await call('historial denegado a administración','/medical-records',403,{token:admin.token});
  await call('edición clínica ajena denegada',recordRoute,404,{method:'PUT',token:physicianOther.token,data:care});
  const history = await call('historial del paciente','/medical-records',200,{token:patientOne.token});
  assert.ok(history.data.some(item => item.id === record.id));
  await call('reserva posterior','/appointments',201,{
    method:'POST',token:patientOne.token,data:{...slot,appointment_time:'10:00'}
  }).then(({data}) => call('cancelación propia','/appointments/'+data.id,200,{
    method:'PUT',token:patientOne.token,data:{status:'cancelled'}
  }));
  if (!local) {
    await call('guardado de documento privado',recordRoute+'/document',204,{method:'PUT',token:physician.token,data:{}});
    await call('lectura denegada a registro ajeno',recordRoute+'/document',404,{token:other.token});
    const snapshot = await call('lectura autorizada del Blob',recordRoute+'/document',200,{token:patientOne.token});
    assert.equal(snapshot.id,record.id);
    const anonymous = await fetch(`https://stsangabrieldev.blob.core.windows.net/medical-documents/atencion-${record.id}.json`);
    assert.ok([401,403,404,409].includes(anonymous.status));
    console.log('OK acceso anónimo a Blob rechazado',anonymous.status);
  }
  console.log(`Pruebas HTTP aprobadas: ${passed}`);
}
main().catch(error => { console.error(error.message); process.exitCode=1; });
