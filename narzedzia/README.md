# Odświeżanie rozkładu autobusów (rozklad.js)
1. W przeglądarce (wbudowanej albo w Chrome) otwórz https://www.publictransport.com.mt/route/41/ i wykonaj w karcie skrypt z `pobierz.js`. Wynik (ok. 660 KB JSON: R, G, N, bad) zapisz jako `raw.json`. Kreska w rozkładzie oznacza, że kurs omija przystanek (pusty wpis).
2. `build.py` czyta raw.json, geo.json (położenie przystanków z OpenStreetMap) i hotel.json i zapisuje `rozklad.js`. Ustaw ścieżki i datę `od`.
3. UWAGA: strona pokazuje rozkład bieżącego tygodnia. Piątek z 29.12.2026 to był Nowy Rok, dlatego build.py pomija osobny piątek i używa rozkładu pn-czw. Jeśli przy pobraniu piątek jest zwykły, usuń ten wyjątek.
4. Sprawdź plan każdego dnia, podnieś wersję V w sw.js. Wgrywaj dopiero po zgodzie Roberta.
