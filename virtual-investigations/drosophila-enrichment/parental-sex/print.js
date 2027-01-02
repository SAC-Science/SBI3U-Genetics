// Open only closed disclosures for printing, including Ctrl+P. Leave the
// selected section and any disclosures already opened by the reader alone.
const printButton = document.getElementById("print");
let expandedForPrint = [];
window.addEventListener("beforeprint", () => {
  for (const detail of document.querySelectorAll("#reading details:not([open])")) {
    expandedForPrint.push(detail);
    detail.open = true;
  }
});
window.addEventListener("afterprint", () => {
  for (const detail of expandedForPrint) detail.open = false;
  expandedForPrint = [];
});
printButton.addEventListener("click", () => window.print());
