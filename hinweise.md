# Hinweise zu den Aufgaben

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
