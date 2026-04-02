# Hinweise zu den Aufgaben

## Blatt 1: Pseudocode und Programmcode

### Aufgabe 1: Pseudocode und Programmcode

Hinweis 1
Überlege, wer die jeweilige Sprache lesen und ausführen soll. Pseudocode richtet sich an den Menschen und hat keine feste Syntax, während Programmcode an eine formale Sprache für die Maschine gebunden ist.

Hinweis 2
Gehe den Pseudocode-Algorithmus aus Aufgabenteil b schrittweise durch, um zu erkennen, dass dort fortlaufend ungerade Zahlen aufsummiert werden.

Hinweis 3
Für die Berechnung der Fakultät in Teil c benötigst du eine Startvariable, die mit 1 initialisiert wird, und eine Schleife, in der diese Variable fortlaufend mit dem Schleifenzähler multipliziert wird.

Siehe Vorlesungsfolien zu Algorithmen und Pseudocode für weitere Details.

### Aufgabe 2: Compiler und Interpreter

Hinweis 1
Achte darauf, dass ein Compiler Quelltext in Maschinencode oder Bytecode übersetzt, wobei reiner Maschinencode abhängig von der jeweiligen Rechnerarchitektur ist.

Hinweis 2
Unterscheide genau, was das Eingabeformat ist: Ein Interpreter nimmt meist den menschenlesbaren Programmcode selbst als Eingabe und verarbeitet ihn direkt.

Siehe Vorlesungsfolien zu Compiler und Interpreter für weitere Details.

### Aufgabe 3: Einrichten der IDE und erstes Programm

Hinweis 1
Wenn du Programme über die Kommandozeile kompilierst und startest, verwendest du javac zum Kompilieren und java zum Ausführen des Programms.

Hinweis 2
In der Entwicklungsumgebung Eclipse kannst du über die Projekteinstellungen unter Compiler sicherstellen, dass die geforderte Java-Version für die Kompilierung verwendet wird.

Siehe Vorlesungsfolien zur Einrichtung der Entwicklungsumgebung für weitere Details.

## Blatt 2: Datentypen und imperative Programmierung

### Aufgabe 1: Eigenschaften von Algorithmen

Hinweis 1
Ein deterministischer Algorithmus verläuft immer exakt auf dem gleichen Weg, während ein determinierter Algorithmus lediglich bei gleicher Eingabe immer das gleiche Endergebnis liefert.

Hinweis 2
Überprüfe für die totale Korrektheit, ob der Algorithmus nicht nur richtige und vollständige Ergebnisse liefert, sondern auch garantiert irgendwann endet beziehungsweise terminiert.

Siehe Vorlesungsfolien zu Eigenschaften von Algorithmen für weitere Details.

### Aufgabe 2: Boolesche Ausdrücke

Hinweis 1
Das Aufstellen von Wertetabellen ist ein bewährtes Vorgehen. Überprüfe systematisch alle Kombinationen von false und true, um Ausdrücke abzugleichen.

Hinweis 2
Informiere dich über die De-Morganschen Gesetze, um zu verstehen, warum logische Ausdrücke wie !(b1 && b2) und (!b1) || (!b2) äquivalent sind.

Siehe Vorlesungsfolien zu Booleschen Ausdrücken für weitere Details.

### Aufgabe 3: Variablen in Java

Hinweis 1
Variablen in Java müssen vor ihrer Verwendung stets deklariert werden, wobei der zugewiesene Datentyp wie zum Beispiel int festlegt, welche Werte die Variable überhaupt annehmen kann.

Siehe Vorlesungsfolien zu Variablen und Datentypen für weitere Details.

### Aufgabe 4: Auswertung von arithmetischen Ausdrücken

Hinweis 1
Achte bei der Auswertung genau auf den Unterschied zwischen einer Ganzzahldivision wie i/2 und einer Fließkommadivision wie i/2.0. Bei der reinen Ganzzahldivision gehen Nachkommastellen verloren.

Hinweis 2
Gehe mathematische Ausdrücke Schritt für Schritt durch und beachte den Unterschied der Rückgabetypen. Beispielsweise liefert eine Ganzzahldivision multipliziert mit einem int wieder einen Integer, multipliziert mit einem double hingegen einen Double.

Siehe Vorlesungsfolien zu Operatoren und Typkonvertierung für weitere Details.

## Blatt 3: Erste Programme und Zustand

### Aufgabe 1: for-Schleife

Hinweis 1
Die for-Schleife besteht aus Initialisierung, Bedingung und Inkrement oder Dekrement. Überlege, wie du den Zähler anpassen musst, zum Beispiel mit i--, um von 10 abwärts zu zählen.

Siehe Vorlesungsfolien zu Kontrollstrukturen für weitere Details.

### Aufgabe 2: while-Schleife

Hinweis 1
Um innerhalb einer Schleife nur die ungeraden Zahlen abzuarbeiten, kannst du entweder in Zweierschritten hochzählen oder den Modulo-Operator verwenden, um auf ungerade Zahlen zu prüfen.

Siehe Vorlesungsfolien zu Kontrollstrukturen für weitere Details.

### Aufgabe 3: Programmzustände

Hinweis 1
Gehe das Programm Zeile für Zeile durch. Achte besonders auf den Gültigkeitsbereich von Variablen: Eine im if-Block deklarierte Variable ist außerhalb des Blocks nicht mehr sichtbar.

Hinweis 2
Lass dich bei Zuweisungen nach Divisionen nicht verwirren: Hier wird oft zuerst eine Ganzzahldivision ausgeführt, bevor das bereits abgerundete Ergebnis einer double-Variablen zugewiesen wird.

Siehe Vorlesungsfolien zu Programmzuständen und Scope für weitere Details.

### Aufgabe 4: Quersumme berechnen

Hinweis 1
Der Modulo-Operator n % 10 ist ideal, um immer exakt die letzte Ziffer einer Zahl im Dezimalsystem zu isolieren.

Hinweis 2
Um die bereits verarbeitete letzte Ziffer einer Zahl abzuschneiden, kannst du die Ganzzahldivision n / 10 nutzen. Mache das solange in einer Schleife, bis n den Wert 0 erreicht hat.

Siehe Vorlesungsfolien zu Schleifen und arithmetischen Ausdrücken für weitere Details.

### Aufgabe 5: Fehler kennenlernen

Hinweis 1
Mach dich damit vertraut, dass Fehlermeldungen des Compilers, wie zum Beispiel bei fehlenden Klammern oder Semikolons, den wahren Grund oder genauen Ort des Fehlers oft nur recht vage einkreisen.

## Blatt 4: Kontrollstrukturen und Arrays

### Aufgabe 1: Fehler finden

Hinweis 1
Achte auf die strikten Namenskonventionen von Klassen in Java.

Hinweis 2
Prüfe genau die Signatur der main-Methode.

Hinweis 3
Unterscheide zwischen Zuweisungen und Vergleichen und überlege, wie logische Ausdrücke formuliert sein müssen.

Siehe Seite 31 von "EiP-03: Grundkonzepte der imperativen Programmierung II: Kontrollfluss und Prozeduren" für weitere Details.

### Aufgabe 2: Verschachtelte Schleifen

Hinweis 1
Überlege, wie man eine äußere- und innere Schleife für die Zeilen des Dreiecks (und die jeweilige Anzahl der Sterne) verwenden kann.

Hinweis 2
Die Anzahl der Sterne, die in der inneren Schleife gezeichnet werden, hängt direkt davon ab, in der wievielten Zeile (welcher Durchlauf der äußeren Schleife) du dich gerade befindest.

Hinweis 3
Mit System.out.print("*") können in der inneren Schleife die Sterne nebeneinander ausgegeben werden. System.out.println() kann danach verwendet werden, um in die nächste Zeile zu springen.

Siehe Seite 16 von "EiP-03: Grundkonzepte der imperativen Programmierung II: Kontrollfluss und Prozeduren" für weitere Details.

### Aufgabe 3: Buchstaben zählen

Hinweis 1
Schleifen können genutzt werden, um über jedes Element eines Objekts zu iterieren und jedes Zeichen einzeln zu prüfen.

Hinweis 2
Achte auf Groß- und Kleinbuchstaben, hier kann man zum Beispiel mit dem logischen ODER Operator arbeiten.

Hinweis 3
Benutze verschiedene Zähler um die Anzahl von verschiedenen Elementen rauszufinden und achte bei der Ausgabe auf das exakt geforderte Format inklusive Anführungszeichen.

Siehe Seite 8 von "EiP-04: Grundkonzepte der Programmierung II: Zusammengesetzte Datentypen" für weitere Details.

### Aufgabe 4: Reverse an Array

Hinweis 1
Es wird ein neues Array mit der gleichen Länge gebraucht, was die Elemente in umgekehrter Reihenfolge speichern kann.

Hinweis 2
Denke an den Edge-Case:  Man sollte erst prüfen, ob das Array null ist, um einen Absturz des Programms zu verhindern.

Hinweis 3
Das Element am Index i des Original-Arrays muss im neuen Array an der Stelle (Länge - 1) - i gespeichert werden.

Siehe Seite 4 von "EiP-04: Grundkonzepte der Programmierung II: Zusammengesetzte Datentypen" für weitere Details.

## Blatt 5: Klassen und UML

### Aufgabe 1: Konzepte der objektorientierten Programmierung

Hinweis 1
Unterscheide konzeptionell zwischen einem generellen "Bauplan" und einer existierenden Instanz, die aus diesem Bauplan hervorgeht.

Hinweis 2
Eigenschaften beschreiben den Zustand (Variablen), während Operationen das Verhalten (Funktionen) definieren.

Siehe Seite 4 von "EiP-05: Grundkonzepte der objektorientierten Programmierung I: Klassen und Objekte" für weitere Details.

### Aufgabe 2: UML Diagramm zu Java-Code

Hinweis 1
Achte in UML-Diagrammen auf die Sichtbarkeiten. Attribute sollten in der Regel privat sein, während Konstruktoren sowie Getter- und Setter-Methoden in der Regel öffentlich sind.

Hinweis 2
Für die Methoden zur Berechnung: Die Fläche eines Quadrats ist das Quadrat seiner Seitenlänge.

Hinweis 3
In der SquareApplication musst du den von dir definierten Konstruktor verwenden und ihm die passenden Datentypen übergeben.

Siehe Seite 40 von "EiP-05: Grundkonzepte der objektorientierten Programmierung I: Klassen und Objekte" für weitere Details.

### Aufgabe 3: Bruchrechnung

Hinweis 1
Kapsle den Zähler und Nenner ab. Im Konstruktor musst du prüfen, ob der übergebene Nenner 0 ist, und diesen Edge-Case behandeln (auf 1 setzen).

Hinweis 2
Orientiere dich für die Addition und Multiplikation an den mathematischen Formeln: Bring die Brüche bei der Addition auf einen gemeinsamen Nenner (n1 * n2).

Hinweis 3
Bei asDouble(): Casten kann verwendet werden, um die Ganzzahldivision zu vermeiden.

Siehe Seite 27 von "EiP-02: Grundkonzepte der imperativen Programmierung I: Datenrepräsentation und Imperative Variable" für weitere Details.

### Aufgabe 4: Quiz

Hinweis 1
Denke bei der Frage zum Vergleichen von Arrays mit == daran, ob wirklich die Inhalte verglichen werden.

Hinweis 2
Überlege, ob Arrays nach der Initialisierung statisch in ihrer Größe sind oder ob sie dynamisch wachsen können.

Siehe Seite 18 von "EiP-04: Grundkonzepte der Programmierung II: Zusammengesetzte Datentypen" für weitere Details.

### Aufgabe 5: Code lesen und verstehen

Hinweis 1
Das 2D-Array numbers speichert die Umsätze. Überlege, ob die Zeilen oder die Spalten den Monaten entsprechen.

Hinweis 2
Die Variable temp rechnet die Werte einer Zeile zusammen. Überlege, was das inhaltlich bedeutet.

Hinweis 3
Die äußere Schleife vergleicht das aktuelle temp mit result. Hier wird nach dem Monat gesucht, der einen bestimmten Extremwert (Maximum oder Minimum) aufweist.

Siehe Seite 10 von "EiP-04: Grundkonzepte der Programmierung II: Zusammengesetzte Datentypen" für weitere Details.

## Blatt 6: Vertiefung zu Klassen

### Aufgabe 1: Pythagoras

Hinweis 1
Die Methode calculate soll static sein. Das bedeutet, sie kann ohne ein existierendes Objekt der Klasse aufgerufen werden.

Hinweis 2
Den Satz des Pythagoras nach c umzustellen erleichtert die Berechnung. Zur Berechnung von Quadratwurzeln kann Math.sqrt() in Java benutzt werden.

Siehe Seite 27 von "EiP-03: Grundkonzepte der imperativen Programmierung II: Kontrollfluss und Prozeduren" für weitere Details.

### Aufgabe 2: Punkte

Hinweis 1
Damit die Punktkoordinaten x und y gekapselt bleiben, sollten sie private sein. Der Zugriff erfolgt ausschließlich über deine Methoden.

Hinweis 2
Für distanceTo: Du kannst die Differenz der x-Koordinaten und y-Koordinaten zweier Punkte wie die Katheten a und b in einem rechtwinkligen Dreieck betrachten. Nutze hierfür deine Pythagoras-Klasse.

Siehe Seite 17 von "EiP-05: Grundkonzepte der objektorientierten Programmierung I: Klassen und Objekte" für weitere Details.

### Aufgabe 3: Dreiecke

Hinweis 1
Berechne zuerst die drei Seitenlängen mithilfe der distanceTo-Methode der Punkte, damit du prüfen kannst, ob es beispielsweise gleichseitig oder gleichschenklig ist.

Hinweis 2
Bei Aufgabe 3b: Kommazahlen (double) können durch interne Rundungen winzige Ungenauigkeiten aufweisen. Vergleiche sie besser nicht mit ==, sondern prüfe, ob die Differenz der Werte kleiner als ein sehr kleiner Wert ist.

Siehe Seite 21 von "EiP-03: Grundkonzepte der imperativen Programmierung II: Kontrollfluss und Prozeduren" für weitere Details.

### Aufgabe 4: Uhrzeiten

Hinweis 1
Konstruktoren mit weniger Parametern können Standardwerte annehmen. Man kann dafür mehrere Konstruktoren untereinander mit this(...) aufrufen.

Hinweis 2
Bei Methoden wie add(Time) oder tick() musst man auf Überläufe achten: Wenn Sekunden oder Minuten über 59 steigen, erhöht sich die nächstgrößere Zeiteinheit.

Hinweis 3
Für die Methode differenceTo können beide Zeiten in Sekunden seit Mitternacht umgewandelt werden, um dann die absolute Differenz auszurechnen und die Sekunden danach wieder in ein Time-Objekt umzuwandeln.

Siehe Seite 21 von "EiP-05: Grundkonzepte der objektorientierten Programmierung I: Klassen und Objekte" für weitere Details.

## Blatt 7: Klassen & Vererbung

### Aufgabe 1: Modellierung Polymorphismus

Hinweis 1
Identifiziere die Gemeinsamkeiten aller Rollen, diese kann man in einer Oberklasse zusammenzufassen. Spezifische Attribute können dann in Unterklassen davon definiert werden.

Hinweis 2
Achte auf die Hierarchie: Nicht jeder Student ist Personnel, aber jeder WiMi und jeder Professor gehört zum Personal. Nutze abstrakte Klassen, um gemeinsame Eigenschaften von Gruppen zusammenzufassen, ohne dass diese Klasse direkt instanziiert werden soll.

Hinweis 3
Die Methode introduce() kann in den Unterklassen durch Überschreiben erweitert werden. Nutze super.introduce(), um den Text der Oberklasse wiederzuverwenden, bevor zusätzlich die spezifischen Informationen der Unterklasse ausgegeben werden.

Siehe Seite 14 von "EiP-06: Grundkonzepte der objektorientierten Programmierung II: Vererbung und Interface" für weitere Details.


### Aufgabe 2: Abstrakte Klassen und Polymorphismus

Hinweis 1
Um verschiedene Formen in einem einzigen Array zu speichern, muss das Array vom Typ der gemeinsamen Oberklasse sein. Überlege dir, welche der gegebenen Klassen das ist.

Hinweis 2
Damit du auf jedem Element im Array .printShape() aufrufen kannst, muss diese Methode bereits in der Oberklasse Shape existieren. Da Shape aber nicht weiß, wie es sich zeichnen soll, muss die Methode dort als abstract deklariert werden.

Hinweis 3
Beim Einlesen der Benutzereingaben: Verwende .equals() (Wertevergleich) für den String-Vergleich. Achte darauf, dass die Schleife korrekt abgebrochen wird, wenn "Ende" eingegeben wird oder das Array voll ist.

Siehe Seite 35 von "EiP-06: Grundkonzepte der objektorientierten Programmierung II: Vererbung und Interface" für weitere Details.

### Aufgabe 3: Quiz

Hinweis 1
Unterscheide genau zwischen den Keywords "extends" (Klassenvererbung) und "implements" (Interfaces). Überlege, wie viele Klassen man erweitern darf und wie viele Interfaces man implementieren kann.

Hinweis 2
Sichtbarkeitsmodifikatoren (private, protected, public) bestimmen, worauf Unterklassen zugreifen dürfen, überlege, was das für die Sichbarkeit der Methoden aus einer Oberklasse bedeutet.

Hinweis 3
Statische Methoden (static) gehören zur Klasse, aber zu einem Objekt. Überlege, ob das Schlüsselwort this in einem solchen Kontext Bedeutung hat.

Siehe Seite 17 von "EiP-06: Grundkonzepte der objektorientierten Programmierung II: Vererbung und Interface" für weitere Details.

### Aufgabe 4: Fun with Strings

Hinweis 1
Für countWords: Die Methode split(" ") teilt einen String an den Leerzeichen. Beachte Sonderfälle wie null oder leere Strings, um Fehler zu vermeiden.

Hinweis 2
Für getQuotedText: Methoden wie indexOf und lastIndexOf können benutzt werden, um die Positionen der Anführungszeichen zu finden. Überlege, was substring genau zurückgibt (Start-Index inklusiv, End-Index exklusiv).

Hinweis 3
Für commonPrefix: Man kann ein von den beiden Strings als initialen Prefix annehmen und diesen so lange um verkürzen, bis der zweite String tatsächlich mit diesem Prefix beginnt (startsWith Methode ist hier hilfreich).

## Blatt 8: Komplexität und Vertiefung zu Klassen

### Aufgabe 1: Komplexität

Hinweis 1
Bei verschachtelten Schleifen (eine Schleife in einer anderen) multipliziert sich in der Regel die Laufzeit. Wenn beide Schleifen bis n (im Worst-Case) laufen, ergibt sich oft quadratische Laufzeit.

Hinweis 2
Wenn eine Schleife nur bis zu einer Konstanten läuft, hängt ihre Laufzeit nicht unbegrenzt von der Eingabegröße ab und ist damit Konstant.

Hinweis 3
In der O-Notation werden konstante Faktoren ignoriert. Eine äussere Schleife mit konstanter Laufzeit ändert die Komplexitätsklasse der inneren Schleife nicht.

Siehe Seite 42 von "EiP-08: Grundkonzepte der Programmierung IV: Sortieralgorithmen und Komplexität" für weitere Details.

### Aufgabe 2: Verkettete Listen

Hinweis 1
Du benötigst eine innere Klasse oder Hilfsklasse, die den eigentlichen int-Wert und eine Referenz auf das nächste Element (next) speichert, damit Elemente "verkettet" werden können.

Hinweis 2
Für append (Hinzufügen am Ende), schaue ob die Liste leer ist, dann müssen nämlich head und tail beide auf das neue Element zeigen. Ist sie nicht leer, dann hänge das neue Element an tail.next an und setze den tail-Zeiger neu.

Hinweis 3
Für remove (Entfernen am Anfang): Hier muss der head-Zeiger auf das nächste Element (head.next) verschoben werden. Denke daran, Sonderfälle zu behandeln.

Siehe Seite 9 von "EiP-07: Grundkonzepte der Programmierung III: Dynamische Datenstrukturen" für weitere Details.

### Aufgabe 3: Binärer Suchbaum

Hinweis 1
Die fundamentale Eigenschaft eines binären Suchbaums ist: Alle Werte im linken Teilbaum sind kleiner als der Wurzelknoten, alle Werte im rechten Teilbaum sind größer.

Hinweis 2
Gehe die Zahlen der Reihe nach durch. Beginne für jede Zahl wieder oben bei der Wurzel und entscheide Schritt für Schritt (links oder rechts), bis du an einer freien Stelle landest, wo du den neuen Wert einfügen kannst.

Siehe Seite 59 von "EiP-07: Grundkonzepte der Programmierung III: Dynamische Datenstrukturen" für weitere Details.

### Aufgabe 4: Zahlen Raten

Hinweis 1
Überlege, wie die Suche heißt, wo der Suchraum (sortiert) in jedem Schritt halbiert wird.

Hinweis 2
Definiere die untere und obere Grenze des Suchraums, sowie ein mittleres Element (Pivotwert).

Hinweis 3
Reagiere auf die Antwort "ja" (Zahl ist größer): Die neue Untergrenze wird hochgesetzt auf das Pivotwert + 1. Bei "nein" muss die Obergrenze auf das Pivotwert gesetzt werden.


Siehe Seite 60 von "EiP-07: Grundkonzepte der Programmierung III: Dynamische Datenstrukturen" für weitere Details.

## Blatt 9: Komplexität, Rekursion und dynamische Datenstrukturen

### Aufgabe 1: Backus-Naur-Form

Hinweis 1
Bei der Backus-Naur-Form (BNF) kann überprüft werden, ob ein Satz valide ist, indem man schaut, ob die Struktur eingehalten wird und gültige Wörter verwendet werden. Prüfe für jeden Ausdruck, ob er sich vollständig aus der Grammatik ableiten lässt.

Hinweis 2
Achte genau auf die Grammatikregeln: Ein "Satz" muss mit "Der" oder "Die" beginnen, gefolgt vom passenden Substantiv und einem Verb, und mit einem Punkt enden. Prüfe jeden Bestandteil einzeln.

Hinweis 3
Zur Klammersprache: Überlege, wie sich korrekt geklammerte Ausdrücke rekursiv aufbauen lassen und was hier als Basisfall dient.

Siehe Seite 42 von "EiP-09: Grundkonzepte der Programmierung V: Funktionaler Algorithmus und Rekursion" für weitere Details.

### Aufgabe 2: Rekursion (Quadratwurzel)

Hinweis 1
Beim Heron-Verfahren gibt die Rekursionstiefe n an, wie oft die Formel angewendet wird (größeres n -> genauere Annäherung). Bei n=0 wird als Basisfall x₀ = (x+1)/2 zurückgegeben.

Hinweis 2
Die Abbruchbedingung der Rekursion ist n == 0. Im rekursiven Fall rufst du die Methode mit n-1 auf und verwendest das Ergebnis in der Formel.

Hinweis 3
Strukturiere deinen Code nach dem Schema: Wenn n == 0, gib den Startwert zurück. Sonst berechne den nächsten Näherungswert mithilfe des rekursiven Aufrufs.

Siehe Seite 19 von "EiP-09: Grundkonzepte der Programmierung V: Funktionaler Algorithmus und Rekursion" für weitere Details.

### Aufgabe 3: Collatz-Vermutung

Hinweis 1
Die Collatz-Folge wird durch zwei Regeln definiert: Ist die Zahl gerade, teile durch 2. Ist sie ungerade, multipliziere mit 3 und addiere 1. Teilbarkeit kann man mit dem Modulo-Operator überprüfen.

Hinweis 2
Für die iterative Lösung (while-Schleife): in jedem Durchlauf gibst du n aus und berechnest dann den neuen Wert von n nach den Collatz-Regeln, bis sie 1 erreicht.

Hinweis 3
Für die rekursive Lösung: Im rekursiven Fall gibst du n aus und rufst die Methode mit dem neuen Wert (n/2 oder 3*n+1) auf, bis der Basisfall erreicht wird (überlege wann der Algorithmus enden soll).

Siehe Seite 8 von "EiP-09: Grundkonzepte der Programmierung V: Funktionaler Algorithmus und Rekursion" für weitere Details.

### Aufgabe 4: Quiz

Hinweis 1
Überlege, was "rein funktional" bedeutet und ob dies auf Java zutrifft (Java erlaubt Seiteneffekte).

Hinweis 2
Rekursion und Iteration können dieselben Probleme lösen, aber auf unterschiedliche Weise. Überlege, ob es Probleme gibt, die nur mit einer der beiden Methoden lösbar sind.

Hinweis 3
Beachte bei den Endlosschleifen-Beispielen den Unterschied zwischen Rekursion und Iteration in Bezug auf Speicher.

Siehe Seite 19 von "EiP-09: Grundkonzepte der Programmierung V: Funktionaler Algorithmus und Rekursion" für weitere Details.


## Blatt 10:

### Aufgabe 1: Packages

Hinweis 1
Packages in Java entsprechen einer Ordnerhierarchie. Überlege, wie sich das auf die Dateistruktur auswirkt.

Hinweis 2
Methoden ohne Sichtbarkeitsmodifikator haben automatisch "package-private" Sichtbarkeit und sind nur innerhalb des gleichen Packages aufrufbar.

Hinweis 3
Prüfe bei jeder Methode: In welchem Package befindet sie sich, welchen Sichtbarkeitsmodifikator hat sie, und von welchem Package aus wird sie aufgerufen?

Siehe Seite 5 von "EiP-10: Grundkonzepte der Programmierung VI: Modularisierung" für weitere Details.

### Aufgabe 2: Objektgeflechte & Referenzen

Hinweis 1
Zeichne ein Speicherdiagramm mit Stack (Variablen) und Heap (Objekte). Verfolge, welche Variable auf welches Objekt zeigt.

Hinweis 2
Wenn mehrere Variablen oder Objekte auf dasselbe Objekt im Heap zeigen, teilen sie sich dieses Objekt.

Hinweis 3
Überlege, was mit einer Variable passiert, wenn eine eine andere Variable ein gemeinsames Objekt verändert.

Siehe Seite 31 von "EiP-05: Grundkonzepte der objektorientierten Programmierung I: Klassen und Objekte" für weitere Details.

### Aufgabe 3: Rekursion & binärer Suchbaum

Hinweis 1
Ein binärer Suchbaum ist eine rekursive Datenstruktur: Jeder Knoten hat einen Wert und kann zwei Kindknoten (links und rechts) haben. Überlege, was das für die Instanzvariablen bedeutet.

Hinweis 2
Bei der Traversierung und beim Einfügen gilt die Suchbaum-Eigenschaft: Kleinere Werte gehören in den linken Teilbaum, größere in den rechten. Überlege bei jeder Methode, was die Abbruchbedingung der Rekursion ist und wie du zwischen links und rechts entscheidest.

Hinweis 3
Für die sortierte Ausgabe, besuche zuerst rekursiv den linken Teilbaum, gib dann den aktuellen Wert aus, und besuche dann den rechten Teilbaum. Beim Einfügen navigiere rekursiv zum richtigen Platz und erstelle dort einen neuen Knoten.

Siehe Seite 57 von "EiP-07: Grundkonzepte der Programmierung III: Dynamische Datenstrukturen" für weitere Details.

### Aufgabe 4: Quiz zu Lambda-Ausdrücken

Hinweis 1
Überlege bei jedem Lambda-Ausdruck: Stimmt die Anzahl der Parameter mit dem Interface überein? Ist die Syntax korrekt?

Hinweis 2
Wichtige Syntaxregeln: Bei mehreren Parametern benötigen Sie Klammern (x, y).

Hinweis 3
Typangaben müssen entweder für alle oder für keinen Parameter erfolgen. Variablen, die im Lambda verwendet werden, müssen final oder effectively final sein.

Siehe Seite 31 von "EiP-09: Grundkonzepte der Programmierung V: Funktionaler Algorithmus und Rekursion" für weitere Details.

## Blatt 11: Generics, Collections & Lambdas

### Aufgabe 1: Generische Klassen

Hinweis 1
Eine generische Klasse wird mit Typparametern in spitzen Klammern deklariert, z.B. class BeispielKlasse<X, Y>. Diese können dann wie normale Typen verwendet werden.
Hinweis 2
Bei der Vererbung von generischen Klassen kann man Typparameter weitergeben oder einschränken. Hier nur ein Typparameter anzugeben bedeutet, dass beide Typparameter der Oberklasse denselben Typ haben.
Hinweis 3
Mit dem "extends" Keyword kannst du ein Typparameter auf Unterklassen von einer Klasse einschränken. Dadurch stehen Methoden, die für die einschränkende Klasse existieren, zur Verfügung.

Siehe Seite 9 von "EiP-11: Grundkonzepte der Programmierung VII: Generischer Datentyp" für weitere Details.

### Aufgabe 2: Collections & Objektorientierte Modellierung

Hinweis 1
Um eine typsichere (Array)List zu erstellen kann man ein Typparameter im Diamond-Operator <> bei der Initialisierung angeben.
Hinweis 2
Für die Sortierung mit List.sort(Comparator) kann man einen Lambda-Ausdruck verwenden: (o1, o2) -> Integer.compare(...).
Hinweis 3
Bei toString() für Exam: Baue den String schrittweise auf mit dem Namen, Jahr in Klammern, und dann jede Frage auf einer neuen Zeile.

Siehe Seite 30 von "EiP-11: Grundkonzepte der Programmierung VII: Generischer Datentyp" und Seite 27 von "EiP-09: Grundkonzepte der Programmierung V: Funktionaler Algorithmus und Rekursion" für weitere Details.

### Aufgabe 3: Lambda-Ausdrücke

Hinweis 1
Eine Klasse, die ein funktionales Interface implementiert, muss die abstrakte Methode des Interfaces überschreiben.
Hinweis 2
Lambda-Ausdrücke für GenericFunction<Integer, Integer> haben die Form x -> Ausdruck (gibt direkt das Ergebnis zurück).
Hinweis 3
Vergleiche die Klassenimplementierung mit dem Lambda: Die Klasse speichert einen Zustand (den Faktor), während der Lambda-Ausdruck den Faktor direkt im Ausdruck verwendet.

Siehe Seite 21 von "EiP-11: Grundkonzepte der Programmierung VII: Generischer Datentyp" und Seite 31 von "EiP-09: Grundkonzepte der Programmierung V: Funktionaler Algorithmus und Rekursion" für weitere Details.

### Aufgabe 4: Quiz

Hinweis 1
Bei ArrayList dürfen nur Referenztypen als Typparameter verwendet werden. Primitive Typen wie int sind nicht erlaubt (aber deren Wrapper-Klassen schon).
Hinweis 2
Der Diamond-Operator <> darf nur auf der rechten Seite der Zuweisung leer sein, nicht auf der linken.
Hinweis 3
Die Länge einer ArrayList wird mit size() abgefragt, Arrays verwenden length, Strings verwenden length().

Siehe Seite 24 von "EiP-11: Grundkonzepte der Programmierung VII: Generischer Datentyp" für weitere Details.

### Aufgabe 5: Galgenraten

Hinweis 1
Zerlege das Problem in Teilaufgaben: Wort speichern, Buchstaben prüfen, Spielstand verwalten, Ausgabe formatieren.
Hinweis 2
Für toString():Iteriere durch jeden Buchstaben des gesuchten Wortes und überlege, ob der Buchstabe schon geraten wurde.
Hinweis 3
Für makeGuess(): Überlege, ob der Buchstabe schon geraten wurde und ob er im Wort vorkommt.

## Blatt 12: Exceptions & IO

### Aufgabe 1: Eigene Exceptions

Hinweis 1
Eine eigene Exception-Klasse erstellt man durch Vererbung von "Exception" oder "RuntimeException". Überlege, welche Variante hier gefordert ist und warum.
Hinweis 2
Bei der ISBN-Validierung: Zerlege das Problem in Teilprobleme. Prüfe zuerst die Länge, dann die spezifischen Regeln.
Hinweis 3
Exception-Hierarchien ermöglichen es, entweder spezifische oder allgemeine Fehler zu fangen. Wenn "IllegalISBN10Exception" und "IllegalISBN13Exception" von "IllegalISBNException" erben, kann der Aufrufer entscheiden, wie spezifisch er reagieren möchte.

Siehe Seite 12 von "EiP-12: Grundkonzepte der Programmierung VIII: Exception Handling und IO-Streams" für weitere Details.

### Aufgabe 2: Try-Catch Quiz

Hinweis 1
Bei mehreren catch-Blöcken ist die Reihenfolge wichtig: Spezifischere Exceptions (Unterklassen) müssen vor allgemeineren Exceptions (Oberklassen) stehen, sonst werden sie nie erreicht.
Hinweis 2
Sobald eine Exception geworfen wird, springt die Ausführung sofort zum passenden catch-Block – der restliche Code im try-Block wird übersprungen.
Hinweis 3
Der "finally". Block wird immer ausgeführt, auch wenn ein "return" im try oder catch-Block steht.

Siehe Seite 21 von "EiP-12: Grundkonzepte der Programmierung VIII: Exception Handling und IO-Streams" für weitere Details.

### Aufgabe 3: IO-Character-Streams

Hinweis 1
Für das Schreiben in Dateien: Ein "BufferedWriter" (gewrappt um einen "FileWriter") bietet gepuffertes Schreiben in eine Datei.
Hinweis 2
Für das Lesen aus Dateien: Ein "BufferedReader" (gewrappt um einen "FileReader") ermöglicht das zeilenweise Lesen mit der "readLine()" Methode.
Hinweis 3
Verwende ein try-catch Block ("try (BufferedReader reader = ...) { ... }"), um sicherzustellen, dass Streams automatisch geschlossen werden.

Siehe Seite 36 von "EiP-12: Grundkonzepte der Programmierung VIII: Exception Handling und IO-Streams" für weitere Details.

### Aufgabe 4: UML-Modellierung

Hinweis 1
Identifiziere zuerst die Klassen aus der Beschreibung: Hotel, Haus und Zimmer. Überlege, welche Attribute jede Klasse benötigt und welche Datentypen dafür geeignet sind.
Hinweis 2
Die Beziehungen zwischen den Klassen sind Kompositionen (gefüllte Raute): Ein Hotel "besitzt" Häuser, ein Haus "besitzt" Zimmer.
Hinweis 3
Für die Verwaltungsmethoden: Überlege, in welcher Klasse jede Methode am sinnvollsten platziert ist.

Siehe Seite 40 von "EiP-05: Grundkonzepte der objektorientierten Programmierung I: Klassen und Objekte" für weitere Details.

## Blatt 13: Bibliotheken und Threads

## Aufgabe 1: Benutzung von Bibliotheken

Hinweis 1
Damit Java externe Klassen finden kann, müssen diese nicht nur heruntergeladen, sondern auch dem "Build Path" (in Eclipse) oder "Class Path" hinzugefügt werden.

Hinweis 2
Die Klasse org.apache.commons.math3.primes.Primes bietet bereits Methoden zur Primfaktorzerlegung an. Lies die Dokumentation, um die passende Methode zu finden.

Hinweis 3
Schleifen und die "contains" Methode sind hilfreich um gemeinsame Elemente von Listen zu finden. Achte darauf, Duplikate im Ergebnis zu vermeiden.

Siehe Seite 27 von "EiP-10: Grundkonzepte der objektorientierten Programmierung VI: Modularisierung" für weitere Details.

### Aufgabe 2: Multithreading-Quiz

Hinweis 1
Unterscheide zwischen dem logischen Ablauf (run) und dem Starten eines neuen Ausführungsstrangs durch das Betriebssystem (start).

Hinweis 2
Ein Thread, der einmal beendet (TERMINATED) ist, kann nicht "recycelt" werden.

Hinweis 3
Die Methode start() der Klasse Thread führt interne Initialisierungen durch und ruft dann run() auf. Überlege, wie @Override sich hier darauf auswirkt.

Siehe Seite 25 von "EiP-13: Grundkonzepte der objektorientierten Programmierung IX: Korrektheit und Threads" für weitere Details.

### Aufgabe 3: Nebenläufigkeit

Hinweis 1
Wenn mehrere Threads auf dieselbe Variable zugreifen (hier der counter), sollte dieser Zugriff synchronisiert bzw. thread-sicher gemacht werden.

Hinweis 2
Verwende einen synchronized Block (auf einem gemeinsamen Objekt), um sicherzustellen, dass immer nur ein Thread gleichzeitig zählt und druckt.

Hinweis 3
Die Hauptmethode muss warten, bis alle Zähl-Threads fertig sind. Man kann die Thread-Objekte in einem Array speichern, um später auf jedem einzelnen .join() aufrufen zu können.

Siehe Seite 37 von "EiP-13: Grundkonzepte der objektorientierten Programmierung IX: Korrektheit und Threads" für weitere Details.


## Blatt 14:

### Aufgabe 1: Strichmännchen zeichnen

Hinweis 1
In der Methode paint(Graphics g) der Klasse JFrame wird gezeichnet. Das an die paint-Methode übergebene Graphics-Objekt stellt Methoden wie drawLine, fillOval oder fillRect bereit.

Hinweis 2
Farben werden mit g.setColor(Color.farbe) gesetzt und gelten für alle nachfolgenden Zeichenoperationen. Es können vordefinierte Farben benutzt werden, wie Color.RED, und es können neue mit RGB-Werten erstellt werden.

Hinweis 3
Mit fillPolygon lassen sich komplexere Formen realisieren (wie der Rock). Diese Methode benötigt zwei Arrays (eines für die X-Koordinaten und eines für die Y-Koordinaten) sowie die Anzahl der Eckpunkte.

Siehe Seite 45 von "EiP-14: Grundkonzepte der Programmierung X: Graphische BenutzeroberflächenFile " für weitere Details.

### Aufgabe 2: TicTacToe

Hinweis 1
Verwenden Sie ein GridLayout für das Spielfeld, um die Buttons gleichmäßig anzuordnen. Die Referenzen zu den JButton-Objekten können zusätzlich in einem zweidimensionalen Array (JButton[][] grid) gespeichert werden, um später gezielt auf Zeilen und Spalten zugreifen zu können.

Hinweis 2
Um auf Klicks zu reagieren, muss das Interface ActionListener implementiert und bei jedem Button mit der addActionListener(this) Methode registriert werden. In der Methode actionPerformed liefert event.getSource() den gedrückten Button, dessen Beschriftung Sie dann dementsprechend mit setText() ändern können.

Hinweis 3
Die Gewinnprüfung sollte nach jedem Zug erfolgen. Überlege, was die Gewinnbedingungen sind und überprüfe, ob sie erfühlt sind, etwa durch das durchiterieren über das 2D-Array. Achte darauf, leere Felder (getText().isBlank()) bei der Prüfung zu ignorieren.

Siehe Seite 14 von "EiP-14: Grundkonzepte der Programmierung X: Graphische BenutzeroberflächenFile " für weitere Details.

