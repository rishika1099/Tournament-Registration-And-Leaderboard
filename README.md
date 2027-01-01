# MatchBoard

**Subject**  Java Programming

**Concepts**  TreeMap ranking, tied scores, input validation and exception handling

Register players, check age eligibility, update scores and export tournament standings.

**[Open the live app](https://rishika1099.github.io/Tournament-Registration-And-Leaderboard/)** | [Java source](src/main/java/App.java) | [Tests](src/test/java/AppTest.java)

![MatchBoard sample session](preview.png)

## Workflow and architecture

```mermaid
flowchart TD
    N0["Player registration"] --> N1["Check age and duplicate names"] --> N2["Eligible roster"] --> N3["Update scores"] --> N4["Group by descending score in TreeMap"] --> N5["Share ranks and sort ties by name"]
    N1 --> N6["Reject invalid entries"]
    N2 --> N7["Recheck minimum age"] --> N8["Hold ineligible players"]
```

## How Java works in this app

[App.java](src/main/java/App.java) implements the data structures and exports methods with `@JSExport`. The [Maven build](pom.xml) uses TeaVM to compile Java bytecode into [engine.js](docs/engine.js). The [browser interface](docs/app.js) imports that module as `api`, so visitors can run the Java logic without installing a JVM.

**Update a score and watch the ranks change**

1. The interface sends the player name and new score to `api.score()`. Java validates the input and updates the player record.
2. When the interface requests `state()`, Java groups eligible players by score in a descending `TreeMap`. Players below the age limit are marked as on hold.
3. Java advances the rank by the size of each group. Two players tied for second occupy two places, so the next player ranks fourth.

From [App.java](src/main/java/App.java#L59)

```java
rank+=groups.get(key).size();
```

## Using the app

Clear the roster or try the six sample players. Edit a score and watch ranks update. Players tied for second place share rank 2 and the next rank is 4. A Java TreeMap groups scores in descending order, then lists tied players alphabetically.

Registration rejects duplicate names and ages below the minimum. Raising the minimum moves existing players to Hold without deleting scores. Lower it to reinstate them. Search filters the display while CSV export includes the entire roster. Records stay in local storage. Use nicknames and sample ages.

## Development

The Java logic runs in the browser. Maven compiles it to an ES module with [TeaVM](https://teavm.org/). The interface uses native browser APIs. This is a single-device demonstration with no backend or multi-user sync.

Use JDK 21 and Maven 3.9 or newer from the repository root.

\`\`\`sh
mvn clean package
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
\`\`\`

Open [localhost](http://127.0.0.1:8000/). Run \`mvn test\` for the Java unit tests. Rebuild and commit \`docs/engine.js\` after editing Java. GitHub Pages serves \`docs/\` from \`main\`.
