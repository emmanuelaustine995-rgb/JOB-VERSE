import test from 'node:test';
import assert from 'node:assert/strict';
import { categorize, detectKind } from '../src/normalize.js';

test('classifies core opportunity sectors separately', () => {
  const cases = [
    ['Agronomist', 'agri'],
    ['Farm Worker', 'agri'],
    ['Finance Officer', 'finance'],
    ['Microfinance Credit Officer', 'finance'],
    ['Business Development Manager', 'business'],
    ['Business Administration Officer', 'business'],
    ['Solar Energy Officer', 'energy'],
    ['Solar PV Technician', 'energy'],
    ['Debt Collection Agent', 'collections'],
    ['Debt Recovery Officer', 'collections'],
    ['Auctioneer', 'auctioneering'],
    ['Asset Disposal Officer', 'auctioneering'],
    ['Domestic Worker', 'domestic'],
    ['Cleaner', 'cleaning'],
    ['Mason', 'trades'],
    ['Customer Care Agent', 'customerCare'],
    ['Factory Production Operator', 'manufacturing'],
    ['Security Guard', 'security'],
    ['Research Assistant', 'science'],
    ['County Public Service Officer', 'public'],
  ];
  for (const [title, expected] of cases) assert.equal(categorize(title), expected, title);
});

test('recognises casual and temporary job types', () => {
  assert.equal(detectKind({ title: 'Casual Farm Worker' }), 'casual');
  assert.equal(detectKind({ title: 'Temporary Harvest Picker' }), 'casual');
  assert.equal(detectKind({ title: 'Software Engineer', remote: true }), 'online');
});
