/**
 * Suite de tests automatisés pour la plateforme de parrainage Club Informatique UGB 2026
 */
import app from './src/app.js';
import { runSeed } from './database/seed.js';
import { pool } from './src/config/database.js';

async function runTests() {
  console.log('🧪 Démarrage de la suite de tests automatisés...');

  // Initialisation
  await runSeed();

  const server = app.listen(5002);
  const BASE = 'http://localhost:5002/api';

  let failed = 0;
  let passed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // 1. Health check
    console.log('\n--- 1. Test Health Check ---');
    const healthRes = await fetch(`${BASE}/health`);
    const healthData = await healthRes.json();
    assert(healthRes.status === 200, 'Statut 200 sur /health');
    assert(healthData.status === 'ok', 'Propriété status === "ok"');

    // 2. Inscription d'un filleul
    console.log('\n--- 2. Test Inscription Filleul ---');
    const testFilleulEmail = `cheikh.test.${Date.now()}@ugb.edu.sn`;
    const testFilleulPhone = `77${Math.floor(1000000 + Math.random() * 9000000)}`;

    const filleulRes = await fetch(`${BASE}/filleuls`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prenom: 'Cheikh Tidiane',
        nom: 'Diop',
        email: testFilleulEmail,
        telephone: testFilleulPhone,
        sexe: 'M',
        filiere: 'MASS',
      }),
    });
    const filleulData = await filleulRes.json();
    assert(filleulRes.status === 201, 'Statut 201 créé pour nouveau filleul');
    assert(filleulData.success === true, 'Succès renvoyé');
    assert(!!filleulData.filleul.code_consultation, 'Code unique généré : ' + filleulData.filleul?.code_consultation);
    const filleulCode = filleulData.filleul.code_consultation;
    const filleulId = filleulData.filleul.id;

    // 3. Test des doublons
    console.log('\n--- 3. Test Détection des Doublons ---');
    const dupRes = await fetch(`${BASE}/filleuls`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prenom: 'Autre',
        nom: 'Personne',
        email: testFilleulEmail,
        telephone: '780000000',
        filiere: 'MASS',
      }),
    });
    assert(dupRes.status === 409, 'Statut 409 Conflit détecté pour email dupliqué');

    // 4. Inscription d'un parrain
    console.log('\n--- 4. Test Inscription Parrain ---');
    const testParrainEmail = `fatou.test.${Date.now()}@ugb.edu.sn`;
    const testParrainPhone = `78${Math.floor(1000000 + Math.random() * 9000000)}`;

    const parrainRes = await fetch(`${BASE}/parrains`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prenom: 'Fatou',
        nom: 'Ndiaye',
        email: testParrainEmail,
        telephone: testParrainPhone,
        formation: 'Licence 3 Informatique',
        niveau_etude: 'Licence 3',
        ufr: 'UFR SAT (Sciences Appliquées et de Technologie)',
      }),
    });
    const parrainData = await parrainRes.json();
    assert(parrainRes.status === 201, 'Statut 201 créé pour nouveau parrain');
    assert(parrainData.success === true, 'Succès parrain renvoyé');

    // 5. Connexion Administrateur
    console.log('\n--- 5. Test Authentification Admin ---');
    const loginRes = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: process.env.INITIAL_ADMIN_EMAIL,
        password: process.env.INITIAL_ADMIN_PASSWORD,
      }),
    });
    const loginData = await loginRes.json();
    assert(loginRes.status === 200, 'Connexion admin statut 200');
    assert(!!loginData.token, 'Jeton JWT généré avec succès');
    const token = loginData.token;

    // 6. Statistiques Admin
    console.log('\n--- 6. Test Statistiques Admin ---');
    const statsRes = await fetch(`${BASE}/admin/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const statsData = await statsRes.json();
    assert(statsRes.status === 200, 'Statistiques récupérées avec succès');
    assert(statsData.stats.totalFilleuls >= 1, 'Total filleuls >= 1');
    assert(statsData.stats.totalParrains >= 1, 'Total parrains >= 1');

    // 7. Saisie d'un résultat d'orientation pour le filleul
    console.log('\n--- 7. Test Saisie Résultat Orientation ---');
    const orientRes = await fetch(`${BASE}/admin/orientations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        filleul_id: filleulId,
        resultat: 'Ton parrain est Fatou Ndiaye (L3 Info, WhatsApp: +221 78 000 00 00)',
        statut: 'publie',
      }),
    });
    assert(orientRes.status === 200, 'Résultat d\'orientation enregistré avec succès');

    // 8. Activation de la publication globale
    console.log('\n--- 8. Test Activation de la Publication ---');
    const pubToggleRes = await fetch(`${BASE}/admin/orientations/publication`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ publie: true }),
    });
    assert(pubToggleRes.status === 200, 'Publication globale activée');

    // Mettre la date cible dans le passé pour tester la consultation
    await fetch(`${BASE}/admin/config/orientation`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        orientation_date: '2026-01-01',
        orientation_heure: '00:00',
        orientations_publiees: true,
      }),
    });

    // 9. Consultation par code unique
    console.log('\n--- 9. Test Consultation par Code Unique ---');
    const consultRes = await fetch(`${BASE}/orientations/consulter/${filleulCode}`);
    const consultData = await consultRes.json();
    assert(consultRes.status === 200, 'Consultation réussie avec code');
    assert(consultData.status_code === 'PUBLISHED', 'Statut PUBLISHED renvoyé');
    assert(consultData.data.code_consultation === filleulCode, 'Code correspondant vérifié');

    // 10. Code invalide
    console.log('\n--- 10. Test Code Invalide ---');
    const invalidCodeRes = await fetch(`${BASE}/orientations/consulter/INVALID-CODE-999`);
    assert(invalidCodeRes.status === 404, 'Statut 404 pour code inexistant');

    console.log(`\n=================================================`);
    console.log(`Résultats des tests : ${passed} réussis, ${failed} échoués`);
    console.log(`=================================================`);

    if (failed > 0) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error('Erreur durant les tests :', error);
    process.exit(1);
  } finally {
    server.close(async () => {
      await pool.end();
    });
  }
}

runTests();

