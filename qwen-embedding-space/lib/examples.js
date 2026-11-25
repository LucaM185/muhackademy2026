// Ready-made examples for the Examples menu (also used by tools/export_leaf_cache.html).
export const EXAMPLES = {
  "Gender · royalty · age": {
    definitions: "age = old - young",
    track: "boy + age * k",
    k: 0,
    axes: { x: "man - woman", y: "(king + queen) - (man + woman)", z: "old - young" },
    labels: { x: "gender", y: "royalty", z: "age" },
    refs: "prince\nprincess\nemperor\nempress\nboy\ngirl\ngrandfather\ngrandmother\ngentleman\nlady",
  },
  "Gender · familiarity · richness": {
    definitions: "gender = male - female",
    track: "mom + gender * k",
    k: 1,
    axes: { x: "friend - stranger", y: "male - female", z: "rich - poor" },
    labels: { x: "familiarity", y: "gender", z: "richness" },
    refs: "mom\ndad\nuncle\naunt\nwoman\nMan\nchild\nboy\ngirl\nwealthy\nneighbor\nenemy",
  },
  "Royalty analogy": {
    definitions: "royal = king - man",
    track: "woman + royal * k",
    k: 1,
    axes: { x: "king - man", y: "woman - man", z: "old - young" },
    labels: { x: "royalty", y: "female", z: "age" },
    refs: "queen\nprince\nprincess\nemperor\nempress\nboy\ngirl\nhusband\nwife",
  },
  "Temperature · size": {
    definitions: "heat = hot - cold",
    track: "water + heat * k",
    k: 0,
    axes: { x: "hot - cold", y: "big - small", z: "fast - slow" },
    labels: { x: "temperature", y: "size", z: "speed" },
    refs: "fire\nice\nsun\nsnow\nelephant\nmouse\nrocket\nturtle\nwater",
  },
};
export const DEFAULT_EXAMPLE = "Gender · royalty · age";
