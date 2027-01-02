import {flySVG} from "../../drosophila-genetics/anatomy.mjs";

// Render each fly separately so its SVG gradients and clip paths have unique IDs.
const adult = {
  sex: "male",
  phenotype: {eyes: "red", body: "tan", wings: "normal", bristles: "normal"}
};
const pair = document.getElementById("normal-wings");
pair.innerHTML = flySVG(adult, "dorsal") + flySVG(adult, "dorsal");
