let data;
let paese = "";
let cause = [];      // nomi delle cause, ordinati dalla più frequente
let conteggi = {};   // quante persone per ogni causa
let nomi = {};       // nome originale da scrivere sotto la montagna
let totaleMorti = 0;

// colori 
let colSfondo;
let colTesto;
let colMontagna;
let colNeve;

// griglia
let numeroColonne;
let dimColonna;
let dimRiga = 230;
let inizioGriglia = 285;

async function setup()
{
  createCanvas(windowWidth, windowHeight);

  colSfondo = color(255);
  colTesto = color(15, 35, 100);
  colMontagna = color(85, 105, 135);
  colNeve = color(225, 236, 248);

  data = await loadTable("everest.csv", ",", "header");

  // leggo il paese dall'indirizzo (detail.html?paese=Nepal)
  paese = decodeURIComponent(getURLParams().paese);

  // conto le cause di morte del paese ogni riga del dataset
  for (let rowNumber = 0; rowNumber < data.getRowCount(); rowNumber++)
  {
    let nationality = data.getString(rowNumber, "Nationality");
    if (nationality === "")
    {
      nationality = "Unknown";
    }

    if (nationality === paese)
    {
      let causa = data.getString(rowNumber, "Cause of death").trim();
      if (causa === "")
      {
        causa = "Unknown";
      }

     //coneggio cause morti
      let chiave = causa.toLowerCase();

      if (conteggi[chiave])
      {
        conteggi[chiave]++;
      } else
      {
        conteggi[chiave] = 1;
        nomi[chiave] = causa;
      }

      totaleMorti++;
    }
  }

  // estrae le cause e le ordina dalla più frequente
  cause = Object.keys(conteggi);
  cause.sort((a, b) => conteggi[b] - conteggi[a]);

 // griglia pagina si ridimensiona
  numeroColonne = ceil(sqrt(cause.length));
  let numeroRighe = ceil(cause.length / numeroColonne);
  resizeCanvas(windowWidth, max(windowHeight, inizioGriglia + numeroRighe * dimRiga + 40));
}

function draw()
{
  if (!data) return;

  background(colSfondo);

  //manima sul pulsante 
  let sopraIndietro = dist(mouseX, mouseY, 62, 44) < 22;

  stroke(colTesto);
  strokeWeight(2);
  if (sopraIndietro)
  {
    fill(colTesto);
    cursor(HAND);
  } else
  {
    fill(colSfondo);
    cursor(ARROW);
  }
  circle(62, 44, 44);

  // freccia
  if (sopraIndietro)
  {
    stroke(colSfondo);
  }
  line(52, 44, 72, 44);
  line(52, 44, 60, 36);
  line(52, 44, 60, 52);

  noStroke();
  fill(colTesto);
  textSize(15);
  text("Back to chart", 96, 49);

  // titolo
  textSize(30);
  text(paese, 40, 120);
  textSize(15);
  text("Causes of death on Everest from " + paese, 40, 150);
  text("Total deaths: " + totaleMorti, 40, 175);

  // legenda
  noFill();
  stroke(colTesto);
  strokeWeight(1);
  rect(30, 195, 340, 65);

  // mini montagna di esempio
  disegnaMontagna(65, 243, 36, 30);

  noStroke();
  fill(colTesto);
  textSize(13);
  text("Each mountain = one cause of death", 100, 223);
  text("Taller mountain = more people", 100, 241);

  // griglia montagne 
  dimColonna = (width - 80) / numeroColonne;

  let xCorrente = 40;
  let yCorrente = inizioGriglia;
  let colonna = 0;

  for (let g = 0; g < cause.length; g++)
  {
    mioGlifo(xCorrente + dimColonna / 2, yCorrente + dimRiga / 2, cause[g]);

    xCorrente = xCorrente + dimColonna;
    colonna++;

    // a fine riga si va a capo
    if (colonna === numeroColonne)
    {
      xCorrente = 40;
      yCorrente = yCorrente + dimRiga;
      colonna = 0;
    }
  }
}

// montagna con numero e nome della causa
function mioGlifo(_x, _y, _chiave)
{
  push();
  translate(_x, _y);

  // più persone = montagna più alta
  let maxNumero = conteggi[cause[0]];
  let altezza = map(conteggi[_chiave], 0, maxNumero, 40, 115);
  let larghezza = altezza * 1.4;

  disegnaMontagna(0, 0, larghezza, altezza);

  // numero e nome sotto la montagna
  noStroke();
  fill(colTesto);
  textAlign(CENTER, TOP);
  textSize(22);
  text(conteggi[_chiave], 0, 8);

  // il testo va a capo da solo dentro il riquadro largo come la cella
  textSize(14);
  text(nomi[_chiave], -dimColonna / 2 + 10, 40, dimColonna - 20);

  pop();
}

// triangolo neve 
function disegnaMontagna(x, y, larghezza, altezza)
{
  stroke(colMontagna);
  strokeWeight(1.5);


  fill(colMontagna);
  triangle(x, y - altezza, x - larghezza / 2, y, x + larghezza / 2, y);

  
  fill(colNeve);
  triangle(x, y - altezza,
           x - larghezza * 0.15, y - altezza * 0.7,
           x + larghezza * 0.15, y - altezza * 0.7);
}

// pulsante
function mousePressed()
{
  if (dist(mouseX, mouseY, 62, 44) < 22)
  {
    window.location.href = "index.html";
  }
}

function windowResized()
{
  let numeroRighe = ceil(cause.length / numeroColonne);
  resizeCanvas(windowWidth, max(windowHeight, inizioGriglia + numeroRighe * dimRiga + 40));
}