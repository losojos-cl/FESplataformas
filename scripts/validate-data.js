#!/usr/bin/env node
/*
 * Valida la consistencia de los datos del repositorio:
 *   - Los países de paises-geo.json coinciden con paises-props.json (y viceversa).
 *   - La clave de paises-props.json coincide con su campo COUNTRY.
 *   - legislacion.json no tiene claves huérfanas.
 *   - Cada central tiene su reseña correspondiente (aviso, no error).
 *
 * Uso: npm run validate  (o: node scripts/validate-data.js)
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const readJSON = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));

const geo = readJSON('data/paises-geo.json');
const props = readJSON('data/paises-props.json');
const legislacion = readJSON('data/legislacion.json');

const problems = [];
const warnings = [];

const geoCountries = geo.features
    .map(f => f.properties && f.properties.COUNTRY)
    .filter(Boolean);
const propsCountries = Object.keys(props);
const legislacionCountries = Object.keys(legislacion);

const unique = arr => [...new Set(arr)];
if (unique(geoCountries).length !== geoCountries.length) {
    problems.push('Hay países duplicados en paises-geo.json');
}

for (const country of geoCountries) {
    if (!(country in props)) {
        problems.push(`"${country}" está en paises-geo.json pero no en paises-props.json`);
    }
}

for (const country of propsCountries) {
    if (!geoCountries.includes(country)) {
        problems.push(`"${country}" está en paises-props.json pero no en paises-geo.json`);
    }
    if (props[country].COUNTRY !== country) {
        problems.push(`En paises-props.json la clave "${country}" no coincide con COUNTRY "${props[country].COUNTRY}"`);
    }
}

for (const country of legislacionCountries) {
    if (!propsCountries.includes(country)) {
        problems.push(`legislacion.json tiene la clave huérfana "${country}" (no coincide con ningún país)`);
    }
}

for (const country of propsCountries) {
    if (!(country in legislacion)) {
        warnings.push(`"${country}" no tiene entrada en legislacion.json`);
    }
    for (let i = 1; i <= 7; i++) {
        const central = props[country][`CENTRAL${i}`];
        const resena = props[country][`RESENA${i}`];
        if (central && !resena) warnings.push(`"${country}": CENTRAL${i} sin RESENA${i}`);
        if (!central && resena) warnings.push(`"${country}": RESENA${i} sin CENTRAL${i}`);
    }
}

console.log(`Países: geo=${geoCountries.length}, props=${propsCountries.length}, legislación=${legislacionCountries.length}`);

if (warnings.length) {
    console.log('\nAvisos:');
    warnings.forEach(w => console.log('  - ' + w));
}

if (problems.length) {
    console.error('\nErrores:');
    problems.forEach(p => console.error('  - ' + p));
    process.exit(1);
}

console.log('\nDatos consistentes.');
