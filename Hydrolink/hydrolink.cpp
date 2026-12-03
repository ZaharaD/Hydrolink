g#include <WiFi.h>
#include <WebServer.h>
#include <time.h>
#include <HCSR04.h>
UltraSonicDistanceSensor distanceSensor(5, 18);  

const char* ssid = "Dibonet";
const char* password = "FMC090326";

const char* ntpServer      = "pool.ntp.org";
const long  gmtOffset      = 0;
const int   daylightOffset = 0;

float dist = 0.0;
#define RELAY_POMPE  27
#define RELAY_VANNE  26

#define DISTANCE_MIN  5
#define DISTANCE_MAX  25
#define SEUIL_BAS     30


WebServer server(80);
float niveauPct    = 0;
bool pompeActive   = false;
bool modeManuel    = false;
bool vanneActive   = false;
bool arrosageProg  = false;
int  progHeure     = 7;
int  progMinute    = 0;
int  progDuree     = 15;


float mesurerNiveau() {
 
  dist = distanceSensor.mesureDistanceCm();
  if (dist <= 0){
    dist = 0;
  }
}


void gererPompe() {
  if ((dist < SEUIL_BAS || modeManuel) && !pompeActive) {
    pompeActive = true;
    modeManuel  = false;
    digitalWrite(RELAY_POMPE, LOW);
  }
  if (pompeActive && dist >= 100) {
    pompeActive = false;
    digitalWrite(RELAY_POMPE, HIGH);
  }
}


void gererArrosage() {
  if (!arrosageProg) return;
  struct tm t;
  if (!getLocalTime(&t)) return;

  int h = t.tm_hour, m = t.tm_min, s = t.tm_sec;
  bool start = (h == progHeure && m == progMinute && s < 10);
  bool stop  = (h * 60 + m >= progHeure * 60 + progMinute + progDuree);

  if (start && !vanneActive) {
    vanneActive = true;
    digitalWrite(RELAY_VANNE, LOW);
  }
  if (vanneActive && stop) {
    vanneActive = false;
    digitalWrite(RELAY_VANNE, HIGH);
  }
}

/
void handleRoot() {
  String c = dist > 60 ? "#2196F3" :
             dist > 30 ? "#FF9800" : "#F44336";

  String html =
    "<!DOCTYPE html><html><head>"
    "<meta charset='UTF-8'>"
    "<meta name='viewport' content='width=device-width,initial-scale=1'>"
    "<title>Mon Reservoir</title>"
    "<style>"
    "body{font-family:Arial;background:#0f172a;color:#fff;margin:0;padding:16px;}"
    ".card{background:#1e293b;border-radius:14px;padding:16px;margin-bottom:12px;}"
    "h2{color:#38bdf8;font-size:1em;margin:0 0 10px;}"
    ".jauge{width:70px;height:160px;background:#0f172a;border:2px solid #38bdf8;"
    "border-radius:8px;position:relative;overflow:hidden;display:inline-block;}"
    ".eau{position:absolute;bottom:0;left:0;right:0;}"
    ".pct{position:absolute;inset:0;display:flex;align-items:center;"
    "justify-content:center;font-size:18px;font-weight:bold;}"
    ".row{display:flex;align-items:center;gap:16px;}"
    ".info{flex:1;}"
    ".lbl{font-size:11px;color:#94a3b8;margin-bottom:2px;}"
    ".val{font-size:18px;font-weight:bold;}"
    ".btn{display:block;width:100%;padding:12px;border-radius:10px;border:none;"
    "font-size:14px;font-weight:bold;cursor:pointer;margin-top:8px;"
    "text-decoration:none;text-align:center;box-sizing:border-box;}"
    ".blue{background:#38bdf8;color:#0f172a;}"
    ".green{background:#22c55e;color:#fff;}"
    ".red{background:#ef4444;color:#fff;}"
    ".gray{background:#334155;color:#94a3b8;}"
    "input[type=number]{background:#0f172a;border:1px solid #334155;color:#fff;"
    "border-radius:6px;padding:6px;font-size:13px;width:55px;}"
    "</style>"
    "<script>setTimeout(()=>location.reload(),6000);</script>"
    "</head><body>";

 
  html += "<div class='card'><h2>Reservoir</h2><div class='row'>";
  html += "<div class='jauge'><div class='eau' style='height:" +
          String((int)dist) + "%;background:" + c + ";'></div>";
  html += "<div class='pct'>" + String((int)niveauPct) + "%</div></div>";
  html += "<div class='info'>";
  html += "<div class='lbl'>Niveau</div>";
  html += "<div class='val' style='color:" + c + ";'>" +
          String((int)niveauPct) + "%</div>";
  html += "<div class='lbl' style='margin-top:8px;'>Pompe</div>";
  html += "<div class='val' style='color:" +
          String(pompeActive ? "#ef4444" : "#22c55e") + ";'>";
  html += String(pompeActive ? "EN MARCHE" : "ARRETEE") + "</div>";
  html += "<a href='/pompe' class='btn blue'>Remplir maintenant</a>";
  html += "</div></div></div>";

 
  html += "<div class='card'><h2>Arrosage</h2>";
  html += "<div class='lbl'>Vanne</div>";
  html += "<div class='val' style='color:" +
          String(vanneActive ? "#22c55e" : "#94a3b8") + ";'>";
  html += String(vanneActive ? "OUVERTE" : "FERMEE") + "</div>";
  html += "<a href='/vanne?a=" + String(vanneActive ? "off" : "on") +
          "' class='btn " + String(vanneActive ? "red" : "green") + "'>";
  html += String(vanneActive ? "Arreter l'arrosage" : "Arroser maintenant") +
          "</a>";

  html += "<hr style='border-color:#334155;margin:12px 0;'>";
  html += "<div class='lbl'>Programme : " +
          String(arrosageProg ? "Actif" : "Inactif") + "</div>";
  html += "<form action='/prog' method='get' style='margin-top:8px;'>";
  html += "<div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap;'>";
  html += "<span style='font-size:12px;color:#94a3b8;'>Heure</span>";
  html += "<input type='number' name='h' min='0' max='23' value='" +
          String(progHeure) + "'>";
  html += "<span style='font-size:12px;color:#94a3b8;'>Min</span>";
  html += "<input type='number' name='m' min='0' max='59' value='" +
          String(progMinute) + "'>";
  html += "<span style='font-size:12px;color:#94a3b8;'>Duree(min)</span>";
  html += "<input type='number' name='d' min='1' max='120' value='" +
          String(progDuree) + "'>";
  html += "</div>";
  html += "<button type='submit' class='btn blue' style='margin-top:8px;'>"
          "Enregistrer programme</button></form>";
  html += "<a href='/prog?disable=1' class='btn gray' style='margin-top:6px;'>"
          "Desactiver programme</a></div>";

  html += "<p style='text-align:center;font-size:11px;color:#475569;margin-top:16px;'>"
          "Actualisation auto toutes les 6s</p>";
  html += "</body></html>";

  server.send(200, "text/html", html);
}

void handlePompe() {
  modeManuel = true;
  server.sendHeader("Location", "/");
  server.send(303);
}

void handleVanne() {
  vanneActive = (server.arg("a") == "on");
  digitalWrite(RELAY_VANNE, vanneActive ? LOW : HIGH);
  server.sendHeader("Location", "/");
  server.send(303);
}

void handleProg() {
  if (server.hasArg("disable")) {
    arrosageProg = false;
  } else {
    progHeure    = server.arg("h").toInt();
    progMinute   = server.arg("m").toInt();
    progDuree    = server.arg("d").toInt();
    arrosageProg = true;
  }
  server.sendHeader("Location", "/");
  server.send(303);
}

void setup() {
  Serial.begin(115200);

  pinMode(TRIG_PIN,    OUTPUT);
  pinMode(ECHO_PIN,    INPUT);
  pinMode(RELAY_POMPE, OUTPUT); digitalWrite(RELAY_POMPE, HIGH);
  pinMode(RELAY_VANNE, OUTPUT); digitalWrite(RELAY_VANNE, HIGH);

  WiFi.begin(ssid, password);
  Serial.print("Connexion WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print("en attente de connexion");
  }
  Serial.println("\nConnecte ! IP: http://" + WiFi.localIP().toString());

  configTime(gmtOffset, daylightOffset, ntpServer);

  server.on("/",      handleRoot);
  server.on("/pompe", handlePompe);
  server.on("/vanne", handleVanne);
  server.on("/prog",  handleProg);
  server.begin();
}


void loop() {
  server.handleClient();
  niveauPct = mesurerNiveau();
  gererPompe();
  gererArrosage();
  //Serial.print("Distance=");
  //Serial.println();
  Serial.print("Niveau=");
  Serial.println(niveauPct);

  delay(1000);
}