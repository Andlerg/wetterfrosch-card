# 🐸 Wetterfrosch TV – Wetterkarte für Home Assistant

**Deutsch** · [English](#-english)

Ein leicht zerstreuter Laubfrosch moderiert in seinem eigenen Fernsehstudio das Wetter vor Ihrer Haustür: mit Videowand, 24-Stunden-Prognose, 5-Tage-Trend, Messinstrumenten, Wetter-Ticker und optionalen Unwetterwarnungen des Deutschen Wetterdienstes.

![Wetterfrosch TV im Studio](images/studio.jpg)

Der Frosch reagiert auf das Wetter:

- **Er klettert seine Leiter hoch oder runter**, je nach Wetterfrosch-Index (0 bis 3), der aus Wetterlage, Wind und Luftdruck berechnet wird.
- **Er zieht sich passend an:** Bei Regen hält er einen Schirm, bei Kälte trägt er Mütze und Schal, bei Sonne eine Sonnenbrille. Bei Sturm fliegt ihm der Hut davon, und nachts trägt er eine Schlafmütze.
- **Bei Unwetterwarnungen wird er nervös:** Er schwitzt, zittert und bekommt Ausrufezeichen. Ab Warnstufe 3 läuft im Studio ein rotes Alarmlicht.
- **Er kommentiert das Wetter** mit wechselnden Sprüchen in der Sprechblase.
- **Die Wetterfahne** auf dem Haus in der Videowand zeigt die echte Windrichtung.

| Nachts | Mit DWD-Unwetterwarnung |
|---|---|
| ![Nacht](images/nacht.jpg) | ![Unwetter](images/unwetter.jpg) |

## Voraussetzungen

- Home Assistant 2024.1 oder neuer
- Eine beliebige **Wetter-Entität** (`weather.*`) mit stündlicher und täglicher Vorhersage, zum Beispiel die Standard-Integration „Meteorologisk institutt (Met.no)“, die bei vielen Installationen schon als `weather.home` eingerichtet ist

Optional:

- **Eigene Sensoren:** ein Außenthermometer, ein weiterer Temperatursensor (z. B. Dachboden oder Gewächshaus) und die Leistung einer PV-Anlage
- **DWD-Unwetterwarnungen** (nur Deutschland): die Integration [Deutscher Wetterdienst (DWD) Weather Warnings](https://www.home-assistant.io/integrations/dwd_weather_warnings/)

## Sprache und Einheiten

Die Karte spricht **Deutsch und Englisch**. Standardmäßig richtet sie sich nach der Sprache, die im Profil des jeweiligen Home-Assistant-Nutzers eingestellt ist. Im Karteneditor lässt sich die Sprache auch fest einstellen.

Die **Maßeinheiten** übernimmt die Karte von Ihrer Wetter-Entität: °C oder °F, km/h, m/s, mph oder Knoten, hPa, mbar oder inHg, mm oder Zoll. Sie müssen dafür nichts einstellen.

## Installation

### Über den Marketplace bzw. HACS (empfohlen)

1. Öffnen Sie den Marketplace (bzw. HACS) und fügen Sie über das Menü oben rechts ein **benutzerdefiniertes Repository** hinzu:
   - Repository: `https://github.com/Andlerg/wetterfrosch-card`
   - Typ: **Dashboard** (bzw. „Lovelace“/„Plugin“)
2. Suchen Sie nach **Wetterfrosch TV** und installieren Sie die Karte.
3. Laden Sie die Seite im Browser neu (Strg + Umschalt + R bzw. in der App: App neu starten).

### Manuell

1. Laden Sie `wetterfrosch-card.js` aus dem [neuesten Release](https://github.com/Andlerg/wetterfrosch-card/releases/latest) herunter.
2. Kopieren Sie die Datei nach `/config/www/wetterfrosch-card.js`.
3. Fügen Sie unter **Einstellungen → Dashboards → ⋮ → Ressourcen** eine Ressource hinzu:
   - URL: `/local/wetterfrosch-card.js`
   - Typ: **JavaScript-Modul**
4. Laden Sie die Seite im Browser neu.

## Einrichtung

Am schönsten wirkt das Studio, wenn es eine ganze Dashboard-Seite füllt:

1. Legen Sie ein neues Dashboard an oder fügen Sie einem bestehenden eine neue **Ansicht** hinzu.
2. Stellen Sie als Ansichtstyp **„Panel (einzelne Karte)“** ein.
3. Fügen Sie die Karte **„Wetterfrosch TV“** hinzu und wählen Sie im Editor Ihre Wetter-Entität und gegebenenfalls Ihre eigenen Sensoren aus.

Die Karte passt sich jeder Breite an. Sie funktioniert auch in normalen Ansichten, ist dort aber entsprechend kleiner.

### Konfiguration in YAML

```yaml
type: custom:wetterfrosch-card
weather: weather.home
# alles Weitere ist optional:
location_name: Musterstadt
language: auto   # auto, de oder en
outdoor_temperature: sensor.aussentemperatur
extra_temperature: sensor.dachboden_temperatur
extra_temperature_name: Dachboden
pv_power: sensor.pv_leistung
warning_level: sensor.musterstadt_aktuelle_warnstufe
prewarning_level: sensor.musterstadt_vorwarnstufe
```

| Option | Pflicht | Beschreibung |
|---|---|---|
| `weather` | ja* | Wetter-Entität. *Fehlt sie, nimmt die Karte die erste gefundene `weather.*`-Entität. |
| `location_name` | nein | Ortsname für Datumszeile und Sprüche. Standard: der Name Ihrer Home-Assistant-Installation. |
| `language` | nein | `auto` (Standard, Sprache des Nutzerprofils), `de` oder `en`. |
| `outdoor_temperature` | nein | Eigener Außentemperatur-Sensor, wird im Ticker angezeigt und mit dem Wetterdienst verglichen. |
| `extra_temperature` | nein | Ein weiterer Temperatursensor, z. B. Dachboden, Keller oder Gewächshaus. |
| `extra_temperature_name` | nein | Bezeichnung für diesen Sensor. Standard: der Name der Entität. |
| `pv_power` | nein | Aktuelle PV-Leistung in W oder kW. Ab 1,5 kW freut sich der Frosch über die Sonne. |
| `warning_level` | nein | DWD-Sensor „Aktuelle Warnstufe“. Ohne ihn werden keine Warnungen angezeigt. |
| `prewarning_level` | nein | DWD-Sensor „Vorwarnstufe“ für Vorabinformationen. |
| `sun` | nein | Sonnen-Entität für Tag und Nacht. Standard: `sun.sun`. |

Sonnenauf- und -untergang, Tageslänge und Mondphase berechnet die Karte selbst aus dem Standort Ihrer Home-Assistant-Installation.

## Barrierefreiheit

Wer in seinem Betriebssystem „Bewegung reduzieren“ eingestellt hat, sieht das Studio ohne Animationen.

## Urheberrecht und Lizenz

© Andreas Lerg – [www.energiewende-tipps.de](https://www.energiewende-tipps.de)

Die Karte steht unter der [MIT-Lizenz](LICENSE). Sie dürfen sie frei verwenden, verändern und weitergeben, solange der Urheberrechtshinweis erhalten bleibt. Bitte lassen Sie auch den Hinweis im Wetter-Ticker stehen – das ist die einzige Gage, die der Frosch bekommt. 🐸

---

## 🇬🇧 English

A slightly scatterbrained tree frog presents the weather on your doorstep from his very own TV studio: with a video wall, 24-hour forecast, 5-day trend, weather instruments, a news ticker and optional severe weather warnings from the German Weather Service (DWD).

![Weather Frog TV in English, with imperial units](images/english.jpg)

**What the frog does:**

- **He climbs up or down his ladder** according to the Weather Frog Index (0 to 3), based on conditions, wind and air pressure.
- **He dresses for the weather:** an umbrella in the rain, a woolly hat and scarf in the cold, sunglasses in the sun. In a gale his hat blows away, and at night he wears a nightcap.
- **Weather warnings make him nervous:** he sweats, trembles and gets exclamation marks. From warning level 3, a red alarm light flashes in the studio.
- **He comments on the weather** with rotating quips in his speech bubble.
- **The weather vane** on the house in the video wall shows the real wind direction.

### Language and units

The card speaks **German and English**. By default it follows the language set in each Home Assistant user's profile; you can also fix the language in the card editor. Units are taken from your weather entity (°C or °F, km/h, m/s, mph or knots, hPa, mbar or inHg, mm or inches), so there is nothing to configure.

### Requirements

- Home Assistant 2024.1 or newer
- Any **weather entity** (`weather.*`) with hourly and daily forecasts, e.g. the built-in Met.no integration (`weather.home`)
- Optional: your own outdoor temperature sensor, an additional temperature sensor (attic, greenhouse …) and your solar power output
- Optional, Germany only: the [DWD Weather Warnings](https://www.home-assistant.io/integrations/dwd_weather_warnings/) integration. The warning texts are supplied by the DWD in German.

### Installation

**Via the Marketplace / HACS (recommended):** add `https://github.com/Andlerg/wetterfrosch-card` as a **custom repository** of type **Dashboard** (or "Lovelace"/"Plugin"), install **Wetterfrosch TV**, then reload your browser.

**Manually:** download `wetterfrosch-card.js` from the [latest release](https://github.com/Andlerg/wetterfrosch-card/releases/latest), copy it to `/config/www/`, add `/local/wetterfrosch-card.js` as a **JavaScript module** under **Settings → Dashboards → ⋮ → Resources**, then reload your browser.

### Setup

The studio looks best filling a whole dashboard view: create a view of type **Panel (single card)** and add the **Wetterfrosch TV** card. Choose your weather entity and optional sensors in the card editor.

```yaml
type: custom:wetterfrosch-card
weather: weather.home
# everything else is optional:
location_name: Springfield
language: en                # auto (default), de or en
outdoor_temperature: sensor.outdoor_temperature
extra_temperature: sensor.greenhouse_temperature
extra_temperature_name: Greenhouse
pv_power: sensor.solar_power
```

The option table in the German section above applies unchanged.

### Copyright and licence

© Andreas Lerg – [www.energiewende-tipps.de](https://www.energiewende-tipps.de)

Released under the [MIT licence](LICENSE). You may use, modify and share the card freely as long as the copyright notice is retained. Please also leave the credit in the weather ticker – it's the only fee the frog gets. 🐸
