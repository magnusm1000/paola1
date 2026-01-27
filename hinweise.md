# Hinweise zu den Aufgaben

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

