// Client-safe language metadata for Code Practice (the runner itself is
// server-only, in lib/codeRunner.ts).

export const CODE_LANGUAGES = ["cpp", "c", "python", "java", "javascript"] as const;
export type CodeLanguage = (typeof CODE_LANGUAGES)[number];

export const LANGUAGE_LABELS: Record<CodeLanguage, string> = {
  cpp: "C++",
  c: "C",
  python: "Python 3",
  java: "Java",
  javascript: "JavaScript (Node)",
};

// Starter templates: a minimal program that reads stdin, per language.
export const STARTER_CODE: Record<CodeLanguage, string> = {
  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // Read input from stdin, print the answer to stdout.

    return 0;
}
`,
  c: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    // Read input from stdin, print the answer to stdout.

    return 0;
}
`,
  python: `import sys

def main():
    data = sys.stdin.read().split()
    # Read input from stdin, print the answer to stdout.

if __name__ == "__main__":
    main()
`,
  java: `import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        // Read input from stdin, print the answer to stdout.
    }
}
`,
  javascript: `const data = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);

// Read input from stdin, print the answer to stdout.
`,
};
