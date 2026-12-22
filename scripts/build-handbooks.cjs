'use strict';
// Keep the handoff overlays in order for both local builds and releases.
for (const name of ['apply-handbook-overlay','apply-handbook-reconciliation','apply-handbook-story','apply-handbook-fourth-chapter','apply-handbook-world-journey','apply-handbook-sishui','apply-handbook-xiapi','apply-handbook-city-interiors','apply-handbook-shared-cities','apply-handbook-weiwater','apply-handbook-unification','apply-handbook-atlas-navigation','apply-handbook-xuzhou-markers','apply-handbook-later-atlas','apply-handbook-exploration','finalize-handbooks']) require('./'+name+'.cjs');
