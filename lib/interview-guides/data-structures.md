=== Introduction to Data Structures
difficulty: easy
---
A **data structure** is a way of organising data in memory so that the operations a program needs - finding, adding, removing, ordering - can be done efficiently. Choosing the right structure is often the difference between an algorithm that finishes in milliseconds and one that never finishes.

> **Algorithm + Data structure = Program** (Niklaus Wirth). The algorithm is the step-by-step procedure; the data structure is how the data it works on is laid out.

### Classification

```mermaid
flowchart TB
    DS["Data structures"] --> P["Primitive: int, char, float, double, pointer"]
    DS --> NP["Non-primitive"]
    NP --> L["Linear"]
    NP --> N["Non-linear"]
    L --> A["Array"]
    L --> S["Stack"]
    L --> Q["Queue"]
    L --> LL["Linked list"]
    N --> T["Tree"]
    N --> G["Graph"]
```

| Type | Arrangement | Examples |
|---|---|---|
| **Linear** | Elements form a sequence; each element has at most one predecessor and one successor | Array, stack, queue, linked list |
| **Non-linear** | An element can be connected to many others (hierarchy or network) | Tree, graph |
| **Static** | Size fixed at compile time | Array |
| **Dynamic** | Size grows and shrinks at run time | Linked list, tree built with `malloc` |

### Operations on data structures
1. **Traversing** - visiting every element once (e.g. printing all records).
2. **Searching** - finding the location of an element with a given value.
3. **Insertion** - adding a new element.
4. **Deletion** - removing an element.
5. **Sorting** - arranging elements in order.
6. **Merging** - combining two sorted collections into one.

### Abstract Data Type (ADT)
An **ADT** describes *what* a type does (its values and operations) without saying *how* it is stored. A **stack** ADT, for instance, is "push, pop, peek, isEmpty". It can be implemented with an array or a linked list - the user of the stack does not care.

### Characteristics of a good algorithm
- **Input / output:** zero or more inputs, at least one output.
- **Definiteness:** every step is unambiguous.
- **Finiteness:** it terminates after a finite number of steps.
- **Effectiveness:** every step is basic enough to be carried out.
- **Independence:** it is language-independent and can be coded in any language.

**Key points:**
- Linear = sequence (array, stack, queue, list); non-linear = hierarchy/network (tree, graph).
- An ADT is the interface; the data structure is the implementation.
- The six basic operations: traverse, search, insert, delete, sort, merge.

=== Algorithm Complexity and Asymptotic Notation
difficulty: easy
---
We measure an algorithm by how its **running time** (time complexity) and **extra memory** (space complexity) grow with the input size `n` - not by seconds on one machine.

### The three notations
| Notation | Meaning | Read as |
|---|---|---|
| **O(g(n))** | Upper bound: f(n) ≤ c·g(n) for all n ≥ n₀ | "at most of order g" - used for **worst case** |
| **Ω(g(n))** | Lower bound: f(n) ≥ c·g(n) for all n ≥ n₀ | "at least of order g" |
| **Θ(g(n))** | Tight bound: both O and Ω | "exactly of order g" |

Constants and lower-order terms are dropped: `3n² + 5n + 7` is **O(n²)**.

### Common growth rates (slowest to fastest growing)
```text
O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(n³) < O(2ⁿ) < O(n!)
```

| Complexity | Example |
|---|---|
| O(1) | Access `a[i]`, push/pop on a stack |
| O(log n) | Binary search |
| O(n) | Linear search, traversing a list |
| O(n log n) | Merge sort, heap sort |
| O(n²) | Bubble / selection / insertion sort, comparing all pairs |
| O(2ⁿ) | Generating all subsets |

### Best, average and worst case
For **linear search** in an array of `n` elements:
- **Best case:** the key is the first element → 1 comparison → O(1).
- **Worst case:** the key is last or absent → n comparisons → O(n).
- **Average case:** about n/2 comparisons → still O(n).

### Counting steps
```c
for (int i = 0; i < n; i++)        // runs n times
    for (int j = 0; j < n; j++)    // runs n times for each i
        sum += a[i][j];            // n * n = n² executions -> O(n²)

for (int i = 1; i < n; i *= 2)     // i = 1, 2, 4, ... -> about log2(n) iterations
    count++;                       // O(log n)
```

### Space complexity
Extra memory used beyond the input. Iterative linear search needs O(1) extra space; recursive merge sort needs O(n) for the temporary array plus O(log n) for the recursion stack.

**Key points:**
- Big-O = upper bound (worst case), Ω = lower bound, Θ = tight bound.
- Drop constants and lower-order terms.
- Halving the problem each step gives O(log n); nested loops over n give O(n²).

=== Arrays and Address Calculation
difficulty: easy
---
An **array** is a fixed-size collection of elements of the **same type** stored in **contiguous memory locations**. Each element is reached by an index, and in C indices start at **0**.

```c
int a[5] = {10, 20, 30, 40, 50};   // a[0] = 10 ... a[4] = 50
```

Because elements are contiguous and equal-sized, the address of any element is computed directly - that is why array access is **O(1)** (random access).

### One-dimensional address formula
```text
Address(a[i]) = Base + i × w
```
`Base` is the address of `a[0]`, `w` is the size of one element in bytes.

*Example:* `int a[10]` at base 1000, `w = 4` → `a[6]` is at 1000 + 6×4 = **1024**.

If the lower bound is not 0 (e.g. `A[LB..UB]` in pseudocode): `Address(A[i]) = Base + (i − LB) × w`, and the number of elements is `UB − LB + 1`.

### Two-dimensional arrays
A matrix `a[m][n]` must still be laid out in one-dimensional memory. There are two orders:

| Order | Stored | Address of a[i][j] (0-based) | Used by |
|---|---|---|---|
| **Row-major** | Row 0 fully, then row 1, ... | `Base + (i × n + j) × w` | C, C++, Java |
| **Column-major** | Column 0 fully, then column 1, ... | `Base + (j × m + i) × w` | Fortran, MATLAB |

*Example:* `int a[3][4]` at base 2000, `w = 4`, find `a[2][1]`.
- Row-major: 2000 + (2×4 + 1)×4 = 2000 + 36 = **2036**.
- Column-major: 2000 + (1×3 + 2)×4 = 2000 + 20 = **2020**.

### Advantages and limitations
| Advantages | Limitations |
|---|---|
| O(1) random access by index | Size fixed when declared |
| Cache-friendly (contiguous) | Insertion / deletion in the middle needs shifting: O(n) |
| Simple to use | Wasted space if declared too large |

**Key points:**
- Contiguous + same-size elements ⇒ address = base + index × size ⇒ O(1) access.
- C stores 2-D arrays in row-major order.
- Middle insertion/deletion is O(n) because elements shift.

=== Array Operations: Traverse, Insert, Delete, Search, Update
difficulty: easy
---
All examples below use an array `a` with `n` filled elements and capacity `MAX`.

### Traversal - O(n)
```c
for (int i = 0; i < n; i++)
    printf("%d ", a[i]);
```

### Insertion at position `pos` - O(n)
Shift elements from the end one place right to open a gap, then write the new value.
```text
Algorithm INSERT(a, n, pos, item)
1. If n == MAX: report overflow and stop
2. j = n - 1
3. While j >= pos: a[j+1] = a[j]; j = j - 1
4. a[pos] = item
5. n = n + 1
```

### Deletion at position `pos` - O(n)
Shift every element after `pos` one place left.
```text
Algorithm DELETE(a, n, pos)
1. item = a[pos]
2. For j = pos to n - 2: a[j] = a[j+1]
3. n = n - 1
```

### A complete program
```c
#include <stdio.h>
#define MAX 100

void display(int a[], int n) {
    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\n");
}

int insert(int a[], int n, int pos, int item) {
    if (n == MAX) { printf("Overflow\n"); return n; }
    for (int j = n - 1; j >= pos; j--) a[j + 1] = a[j];
    a[pos] = item;
    return n + 1;
}

int delete_at(int a[], int n, int pos) {
    for (int j = pos; j < n - 1; j++) a[j] = a[j + 1];
    return n - 1;
}

int search(int a[], int n, int key) {
    for (int i = 0; i < n; i++)
        if (a[i] == key) return i;
    return -1;
}

int main(void) {
    int a[MAX] = {1, 3, 5, 7, 8};
    int n = 5;
    n = insert(a, n, 2, 10);    display(a, n);
    n = delete_at(a, n, 3);     display(a, n);
    printf("8 found at index %d\n", search(a, n, 8));
    a[1] = 30;                  display(a, n);   /* update: O(1) */
    return 0;
}
```
```text
1 3 10 5 7 8
1 3 10 7 8
8 found at index 4
1 30 10 7 8
```

### Complexity summary
| Operation | Time |
|---|---|
| Access / update by index | O(1) |
| Insert / delete at end | O(1) |
| Insert / delete at beginning or middle | O(n) |
| Linear search | O(n) |
| Binary search (sorted array) | O(log n) |

**Key points:**
- Insertion shifts right starting from the **last** element (otherwise values get overwritten).
- Deletion shifts left starting from the deleted position.
- Check for overflow before inserting and underflow before deleting.

=== Sparse Matrices and the Triplet Representation
difficulty: medium
---
A **sparse matrix** is a matrix in which most elements are zero. Storing all `m × n` values wastes memory and time, so we store only the **non-zero** elements.

A common rule of thumb: a matrix is sparse when the number of non-zero elements is much smaller than `m × n` (e.g. fewer than about a third of the entries).

### Triplet (3-tuple) representation
Each non-zero element is stored as `(row, column, value)`. Row 0 of the triplet table is a **header**: number of rows, number of columns, number of non-zero values.

```text
Matrix (4 x 5)            Triplet table
0 0 3 0 4                 row col val
0 0 5 7 0                  4   5   6     <- header: 4 rows, 5 cols, 6 non-zeros
0 0 0 0 0                  0   2   3
0 2 6 0 0                  0   4   4
                           1   2   5
                           1   3   7
                           3   1   2
                           3   2   6
```

Space: a full matrix needs `m × n` cells (20 here); the triplet form needs `3 × (t + 1)` where `t` is the number of non-zeros (21 here - savings appear as the matrix grows; a 1000×1000 matrix with 50 non-zeros needs 153 cells instead of 1,000,000).

### Converting to triplet form in C
```c
#include <stdio.h>

int main(void) {
    int m[4][5] = {{0,0,3,0,4},{0,0,5,7,0},{0,0,0,0,0},{0,2,6,0,0}};
    int t[21][3], k = 1;
    for (int i = 0; i < 4; i++)
        for (int j = 0; j < 5; j++)
            if (m[i][j] != 0) {
                t[k][0] = i; t[k][1] = j; t[k][2] = m[i][j];
                k++;
            }
    t[0][0] = 4; t[0][1] = 5; t[0][2] = k - 1;
    for (int i = 0; i < k; i++)
        printf("%d %d %d\n", t[i][0], t[i][1], t[i][2]);
    return 0;
}
```

### Other representations
- **Linked list:** each node holds row, column, value and a `next` pointer - easy to insert new non-zeros.
- **Compressed Sparse Row (CSR):** used in scientific computing and machine learning libraries.

### Transpose of a sparse matrix
Swap the row and column of every triplet, then sort the triplets by the new row. The simple method is O(cols × t); the **fast transpose** method counts the elements per column first and places each triplet directly, in O(cols + t).

**Key points:**
- Store only non-zeros as (row, col, value), with a header row (rows, cols, count).
- Saves memory and avoids processing zeros.
- Fast transpose runs in O(columns + non-zeros).

=== Stack: Concept and Array Implementation
difficulty: easy
---
A **stack** is a linear data structure in which insertion and deletion happen at **one end only**, called the **top**. It follows **LIFO - Last In, First Out**: the last element pushed is the first popped. Think of a pile of plates.

### Operations - all O(1)
| Operation | Action |
|---|---|
| `push(x)` | Add `x` on top. Error **overflow** if the stack is full. |
| `pop()` | Remove and return the top element. Error **underflow** if empty. |
| `peek()` / `top()` | Return the top element without removing it. |
| `isEmpty()` | `top == -1` |
| `isFull()` | `top == MAX - 1` |

```mermaid
flowchart LR
    A["push 10"] --> B["push 20"] --> C["push 30"] --> D["pop returns 30"] --> E["peek returns 20"]
```

### Array implementation
```c
#include <stdio.h>
#define MAX 5

int stack[MAX];
int top = -1;

int isFull(void)  { return top == MAX - 1; }
int isEmpty(void) { return top == -1; }

void push(int x) {
    if (isFull()) { printf("Stack overflow\n"); return; }
    stack[++top] = x;
}

int pop(void) {
    if (isEmpty()) { printf("Stack underflow\n"); return -1; }
    return stack[top--];
}

int peek(void) {
    if (isEmpty()) { printf("Stack is empty\n"); return -1; }
    return stack[top];
}

int main(void) {
    push(10); push(20); push(30);
    printf("Popped: %d\n", pop());
    printf("Top: %d\n", peek());
    return 0;
}
```
```text
Popped: 30
Top: 20
```

Note the order: **push** increments `top` *then* stores (`++top`); **pop** reads *then* decrements (`top--`).

### Applications
- Function calls and recursion (the call stack).
- Expression conversion (infix → postfix) and evaluation.
- Balanced-parentheses checking.
- Undo in editors, back button in browsers.
- Backtracking (maze solving, DFS).
- Reversing a string or a list.

**Key points:**
- LIFO; all operations O(1).
- Empty: `top == -1`; full: `top == MAX - 1`.
- Push on a full stack = overflow; pop on an empty stack = underflow.

=== Expression Notations: Infix, Prefix and Postfix
difficulty: medium
---
An arithmetic expression can be written in three ways depending on where the operator goes:

| Notation | Operator position | Example of A + B | Also called |
|---|---|---|---|
| **Infix** | Between operands | `A + B` | - |
| **Prefix** | Before operands | `+ A B` | Polish notation |
| **Postfix** | After operands | `A B +` | Reverse Polish notation (RPN) |

### Why postfix?
Infix needs **precedence rules and parentheses** to be unambiguous: `A + B * C` means `A + (B * C)`. Prefix and postfix never need parentheses - the order of operators fully determines the order of evaluation. A computer can evaluate postfix in **one left-to-right scan with a stack**, so compilers convert infix to postfix (or to a tree) first.

### Precedence and associativity (used in these notes)
| Operator | Precedence | Associativity |
|---|---|---|
| `^` (power) | Highest | Right to left |
| `*` `/` `%` | Middle | Left to right |
| `+` `-` | Lowest | Left to right |

### Converting by hand
Fully parenthesise according to precedence, then move each operator to the end (postfix) or start (prefix) of its parenthesis pair.

*Example:* `A + B * C - D`
```text
Parenthesised: ((A + (B * C)) - D)
Postfix:       A B C * + D -
Prefix:        - + A * B C D
```

*Example:* `(A + B) * (C - D)`
```text
Postfix:  A B + C D - *
Prefix:   * + A B - C D
```

*Example with right-associative power:* `A ^ B ^ C` = `A ^ (B ^ C)`
```text
Postfix:  A B C ^ ^
```

### Quick checks
- Operands appear in the **same order** in all three notations; only operator positions change.
- In a valid postfix expression, scanning left to right, the count of operands seen always exceeds the count of operators seen, and at the end `operands = operators + 1` (for binary operators).

**Key points:**
- Prefix = Polish, postfix = Reverse Polish.
- Postfix/prefix need no parentheses and no precedence rules to evaluate.
- Operand order never changes between notations.

=== Infix to Postfix Conversion Using a Stack
difficulty: medium
---
The stack holds **operators and left parentheses**; operands go straight to the output.

### Algorithm
Scan the infix expression from left to right:
1. **Operand** → append to the output.
2. **`(`** → push.
3. **`)`** → pop and output until `(` is popped; discard both parentheses.
4. **Operator `op`** → while the stack top is an operator with **higher precedence**, or **equal precedence and `op` is left-associative**, pop it to the output. Then push `op`.
5. At the end, pop all remaining operators to the output.

### Trace: `A + B * (C - D) / E`
| Symbol | Stack | Output |
|---|---|---|
| A | | A |
| + | + | A |
| B | + | A B |
| * | + * | A B |
| ( | + * ( | A B |
| C | + * ( | A B C |
| - | + * ( - | A B C |
| D | + * ( - | A B C D |
| ) | + * | A B C D - |
| / | + / | A B C D - * |
| E | + / | A B C D - * E |
| end | | A B C D - * E / + |

At `/`, the stack top `*` has equal precedence and both are left-associative, so `*` is popped first.

### C program
```c
#include <stdio.h>
#include <ctype.h>

char stack[100];
int top = -1;

void push(char c) { stack[++top] = c; }
char pop(void)    { return stack[top--]; }

int prec(char c) {
    if (c == '^') return 3;
    if (c == '*' || c == '/' || c == '%') return 2;
    if (c == '+' || c == '-') return 1;
    return 0;   /* '(' */
}

void infixToPostfix(const char *in, char *out) {
    int k = 0;
    for (int i = 0; in[i]; i++) {
        char c = in[i];
        if (isalnum((unsigned char)c)) out[k++] = c;
        else if (c == '(') push(c);
        else if (c == ')') {
            while (top != -1 && stack[top] != '(') out[k++] = pop();
            pop();                                   /* remove '(' */
        } else {
            while (top != -1 && stack[top] != '(' &&
                   (prec(stack[top]) > prec(c) ||
                    (prec(stack[top]) == prec(c) && c != '^')))
                out[k++] = pop();
            push(c);
        }
    }
    while (top != -1) out[k++] = pop();
    out[k] = '\0';
}

int main(void) {
    char out[100];
    infixToPostfix("A+B*(C-D)/E", out);
    printf("%s\n", out);
    return 0;
}
```
```text
ABCD-*E/+
```

### Complexity
Each symbol is pushed and popped at most once → **O(n)** time and O(n) stack space.

**Infix to prefix (one method):** reverse the infix string, swap `(` and `)`, convert to postfix (treating equal precedence as *not* popping for left-associative operators), then reverse the result.

**Key points:**
- Operands go straight to output; the stack holds only operators and `(`.
- Pop while top has higher precedence (or equal and left-associative).
- `^` is right-associative, so an equal-precedence `^` on the stack is not popped.

=== Evaluating a Postfix Expression
difficulty: medium
---
Postfix evaluation uses a stack of **operands**.

### Algorithm
Scan from left to right:
1. **Operand** → push it.
2. **Operator** → pop the top two values: the first popped is the **right** operand (`B`), the second is the **left** operand (`A`). Compute `A op B` and push the result.
3. At the end the stack holds exactly one value - the answer.

The order matters for `-`, `/` and `^`: for `8 2 /` we pop 2 then 8 and compute `8 / 2 = 4`.

### Trace: `5 6 2 + * 12 4 / -`
(Infix: `5 * (6 + 2) - 12 / 4`)

| Symbol | Action | Stack |
|---|---|---|
| 5 | push | 5 |
| 6 | push | 5 6 |
| 2 | push | 5 6 2 |
| + | 6 + 2 = 8 | 5 8 |
| * | 5 * 8 = 40 | 40 |
| 12 | push | 40 12 |
| 4 | push | 40 12 4 |
| / | 12 / 4 = 3 | 40 3 |
| - | 40 - 3 = 37 | 37 |

**Result: 37**

### C program (single-digit operands)
```c
#include <stdio.h>
#include <ctype.h>

int stack[100], top = -1;
void push(int x) { stack[++top] = x; }
int  pop(void)   { return stack[top--]; }

int evaluate(const char *exp) {
    for (int i = 0; exp[i]; i++) {
        char c = exp[i];
        if (isdigit((unsigned char)c)) push(c - '0');
        else {
            int b = pop(), a = pop();
            switch (c) {
                case '+': push(a + b); break;
                case '-': push(a - b); break;
                case '*': push(a * b); break;
                case '/': push(a / b); break;
            }
        }
    }
    return pop();
}

int main(void) {
    printf("%d\n", evaluate("231*+9-"));   /* 2 + 3*1 - 9 */
    return 0;
}
```
```text
-4
```

### Evaluating prefix
Same idea, but scan **right to left**, and the first value popped is the **left** operand.

**Key points:**
- Stack of operands; one left-to-right pass; O(n).
- On an operator: `b = pop(); a = pop(); push(a op b);`
- A valid expression leaves exactly one value on the stack.

=== Recursion, the Call Stack and Backtracking
difficulty: medium
---
### The call stack
Each time a function is called, the system pushes an **activation record** (stack frame) onto the **call stack**. It holds:
- the function's **parameters** and **local variables**,
- the **return address** (where to continue in the caller),
- saved registers / the caller's frame pointer.

When the function returns, its frame is popped and control goes back to the return address. Because the most recently called function finishes first, a **stack (LIFO)** is the natural structure.

### Recursion
A function that calls itself. It needs:
1. A **base case** that stops the recursion.
2. A **recursive case** that moves towards the base case.

```c
int fact(int n) {
    if (n <= 1) return 1;        /* base case */
    return n * fact(n - 1);      /* recursive case */
}
```

Call stack for `fact(4)`:
```text
fact(4) waits for fact(3)
  fact(3) waits for fact(2)
    fact(2) waits for fact(1)
      fact(1) returns 1          <- base case, frames start popping
    fact(2) returns 2 * 1 = 2
  fact(3) returns 3 * 2 = 6
fact(4) returns 4 * 6 = 24
```

Missing or unreachable base case → frames keep piling up → **stack overflow** (segmentation fault in C).

### Recursion vs iteration
| Recursion | Iteration |
|---|---|
| Uses the call stack: O(depth) extra space | Usually O(1) extra space |
| Natural for trees, divide-and-conquer, backtracking | Natural for simple loops |
| Function-call overhead | Faster in practice |

Any recursion can be rewritten iteratively using an **explicit stack**.

**Tail recursion:** the recursive call is the last action of the function. Compilers can optimise it into a loop.

### Tower of Hanoi
Move `n` disks from peg A to C using B: move `n−1` to B, move the largest to C, move `n−1` from B to C. Moves = **2ⁿ − 1**.

### Backtracking
Backtracking builds a solution step by step and **undoes the last step** when it hits a dead end - exactly a stack: push a choice, and pop it when it fails. Examples: solving a maze, N-Queens, generating permutations, DFS on a graph.

```text
Maze: at each cell, push the move and go forward.
Dead end -> pop the last move and try the next direction from the previous cell.
```

**Key points:**
- Every call pushes an activation record (parameters, locals, return address).
- Recursion needs a base case; otherwise stack overflow.
- Backtracking = try, and on failure pop back to the previous choice.

=== Queue: Concept and Array Implementation
difficulty: easy
---
A **queue** is a linear data structure where insertion happens at one end (the **rear**) and deletion at the other (the **front**). It follows **FIFO - First In, First Out**, like people in a ticket line.

### Operations - all O(1)
| Operation | Action |
|---|---|
| `enqueue(x)` | Insert at the rear. **Overflow** if full. |
| `dequeue()` | Remove from the front. **Underflow** if empty. |
| `front()` / `peek()` | Read the front element. |
| `isEmpty()` / `isFull()` | Check the state. |

### Linear queue with an array
`front` and `rear` start at `-1`.
```c
#include <stdio.h>
#define MAX 5

int q[MAX], front = -1, rear = -1;

void enqueue(int x) {
    if (rear == MAX - 1) { printf("Queue overflow\n"); return; }
    if (front == -1) front = 0;        /* first element */
    q[++rear] = x;
}

int dequeue(void) {
    if (front == -1 || front > rear) { printf("Queue underflow\n"); return -1; }
    return q[front++];
}

int main(void) {
    enqueue(10); enqueue(20); enqueue(30);
    printf("%d ", dequeue());
    printf("%d\n", dequeue());
    return 0;
}
```
```text
10 20
```

### The problem with a linear queue
After a few dequeues, the slots before `front` are empty but **can never be reused**: once `rear == MAX - 1` the queue reports overflow even if it is almost empty.

```text
After 5 enqueues and 3 dequeues (MAX = 5):
index:   0   1   2   3   4
value:   -   -   -   40  50
                     ^front  ^rear = 4 -> "full", yet 3 slots are free
```

The fix is the **circular queue** (next topic).

### Applications
- CPU and disk scheduling, print spoolers.
- Buffers between producer and consumer (keyboard buffer, I/O buffers).
- Breadth-first search (BFS) in trees and graphs.
- Handling requests on a web server in arrival order.

**Key points:**
- FIFO; insert at rear, delete at front; O(1) each.
- In a linear array queue, freed front slots are wasted.
- BFS uses a queue; DFS uses a stack.

=== Circular Queue, Deque and Priority Queue
difficulty: medium
---
### Circular queue
Treat the array as a ring: after index `MAX - 1` comes index `0`. Indices advance with **modulo**:
```text
rear  = (rear + 1) % MAX
front = (front + 1) % MAX
```

```c
#include <stdio.h>
#define MAX 5

int q[MAX], front = -1, rear = -1;

int isFull(void)  { return (rear + 1) % MAX == front; }
int isEmpty(void) { return front == -1; }

void enqueue(int x) {
    if (isFull()) { printf("Overflow\n"); return; }
    if (isEmpty()) front = 0;
    rear = (rear + 1) % MAX;
    q[rear] = x;
}

int dequeue(void) {
    if (isEmpty()) { printf("Underflow\n"); return -1; }
    int x = q[front];
    if (front == rear) front = rear = -1;      /* queue became empty */
    else front = (front + 1) % MAX;
    return x;
}

int main(void) {
    for (int i = 1; i <= 5; i++) enqueue(i * 10);
    dequeue(); dequeue();
    enqueue(60); enqueue(70);                  /* reuse slots 0 and 1 */
    while (!isEmpty()) printf("%d ", dequeue());
    printf("\n");
    return 0;
}
```
```text
30 40 50 60 70
```

- **Full:** `(rear + 1) % MAX == front`.
- **Empty:** `front == -1` (with this convention).
- Another common convention keeps one slot always empty, with `front = rear = 0` initially; then empty is `front == rear` and the capacity is `MAX − 1`.
- Number of elements: `(rear − front + MAX) % MAX + 1` when not empty.

### Deque (double-ended queue)
Insertion and deletion at **both** ends.
- **Input-restricted deque:** insert at one end only, delete at both.
- **Output-restricted deque:** delete at one end only, insert at both.

A deque can act as both a stack and a queue.

### Priority queue
Each element has a **priority**; the element with the highest priority is removed first (ties broken by arrival order).

| Implementation | Insert | Delete-max |
|---|---|---|
| Unsorted array | O(1) | O(n) |
| Sorted array / list | O(n) | O(1) |
| **Binary heap** | **O(log n)** | **O(log n)** |

Uses: CPU scheduling, Dijkstra's shortest path, Huffman coding, event simulation.

**Key points:**
- Circular queue reuses space with `% MAX`; full when `(rear+1) % MAX == front`.
- Deque: both ends; input-/output-restricted variants.
- A binary heap gives O(log n) priority-queue operations.

=== Singly Linked List: Creation, Insertion and Deletion
difficulty: medium
---
A **linked list** is a linear collection of **nodes**, where each node stores data and a pointer to the **next** node. The nodes are allocated dynamically and need **not** be contiguous. `head` points to the first node; the last node's `next` is `NULL`.

```mermaid
flowchart LR
    H["head"] --> A["10 | next"] --> B["20 | next"] --> C["30 | NULL"]
```

```c
struct node {
    int data;
    struct node *next;
};
```

### Array vs linked list
| | Array | Linked list |
|---|---|---|
| Memory | Contiguous, fixed size | Scattered, grows at run time |
| Access i-th element | O(1) | O(n) - must walk from head |
| Insert/delete at front | O(n) | **O(1)** |
| Extra memory | None | One pointer per node |
| Cache behaviour | Good | Poor |

### Insertion
```c
#include <stdio.h>
#include <stdlib.h>

struct node { int data; struct node *next; };

struct node *newNode(int x) {
    struct node *n = malloc(sizeof *n);
    n->data = x;
    n->next = NULL;
    return n;
}

/* O(1) */
struct node *insertBegin(struct node *head, int x) {
    struct node *n = newNode(x);
    n->next = head;
    return n;                         /* new head */
}

/* O(n) */
struct node *insertEnd(struct node *head, int x) {
    struct node *n = newNode(x);
    if (head == NULL) return n;
    struct node *p = head;
    while (p->next != NULL) p = p->next;
    p->next = n;
    return head;
}

/* insert after the node holding `key` */
void insertAfter(struct node *head, int key, int x) {
    struct node *p = head;
    while (p != NULL && p->data != key) p = p->next;
    if (p == NULL) return;            /* key not found */
    struct node *n = newNode(x);
    n->next = p->next;                /* link the new node first ...  */
    p->next = n;                      /* ... then redirect p          */
}
```

The order in `insertAfter` matters: if `p->next = n` ran first, the rest of the list would be lost.

### Deletion
```c
/* delete the first node holding `key` */
struct node *deleteKey(struct node *head, int key) {
    if (head == NULL) return NULL;
    if (head->data == key) {           /* deleting the head */
        struct node *t = head->next;
        free(head);
        return t;
    }
    struct node *p = head;
    while (p->next != NULL && p->next->data != key) p = p->next;
    if (p->next != NULL) {
        struct node *t = p->next;
        p->next = t->next;             /* bypass the node */
        free(t);                       /* release its memory */
    }
    return head;
}

void display(struct node *head) {
    for (struct node *p = head; p != NULL; p = p->next) printf("%d -> ", p->data);
    printf("NULL\n");
}

int main(void) {
    struct node *head = NULL;
    head = insertEnd(head, 20);
    head = insertEnd(head, 30);
    head = insertBegin(head, 10);
    insertAfter(head, 20, 25);
    display(head);
    head = deleteKey(head, 10);
    head = deleteKey(head, 30);
    display(head);
    return 0;
}
```
```text
10 -> 20 -> 25 -> 30 -> NULL
20 -> 25 -> NULL
```

**Key points:**
- Node = data + `next`; the list ends at `NULL`.
- Insert/delete at the front is O(1); reaching a position is O(n).
- When inserting, link the new node to its successor **before** relinking the predecessor; always `free` deleted nodes.

=== Linked List Operations: Traverse, Search, Count and Reverse
difficulty: medium
---
### Traverse and count - O(n)
```c
int count(struct node *head) {
    int c = 0;
    for (struct node *p = head; p != NULL; p = p->next) c++;
    return c;
}
```

### Search - O(n)
```c
struct node *search(struct node *head, int key) {
    while (head != NULL && head->data != key) head = head->next;
    return head;                  /* NULL if not found */
}
```
Binary search is **not** practical on a linked list: reaching the middle takes O(n).

### Reverse (iterative) - O(n) time, O(1) space
Walk the list with three pointers and flip each `next` pointer.
```c
struct node *reverse(struct node *head) {
    struct node *prev = NULL, *cur = head, *next;
    while (cur != NULL) {
        next = cur->next;    /* remember the rest   */
        cur->next = prev;    /* flip the pointer    */
        prev = cur;          /* move prev forward   */
        cur = next;          /* move cur forward    */
    }
    return prev;             /* new head */
}
```

```text
Before: 1 -> 2 -> 3 -> NULL
Step 1: NULL <- 1    2 -> 3 -> NULL
Step 2: NULL <- 1 <- 2    3 -> NULL
Step 3: NULL <- 1 <- 2 <- 3        head = 3
```

### Reverse (recursive) - O(n) time, O(n) stack
```c
struct node *reverseRec(struct node *head) {
    if (head == NULL || head->next == NULL) return head;
    struct node *rest = reverseRec(head->next);
    head->next->next = head;
    head->next = NULL;
    return rest;
}
```

### Classic interview tricks
- **Middle node:** move `slow` one step and `fast` two steps; when `fast` reaches the end, `slow` is at the middle.
- **Cycle detection (Floyd):** same two pointers; if they ever meet, there is a loop.
- **n-th node from the end:** advance one pointer `n` steps, then move both until the first reaches the end.
- **Free the whole list:** save `next` before freeing each node.

```c
void freeList(struct node *head) {
    while (head != NULL) {
        struct node *t = head->next;
        free(head);
        head = t;
    }
}
```

**Key points:**
- Traversal, search and count are O(n).
- Iterative reverse uses `prev`, `cur`, `next` and O(1) extra space.
- Slow/fast pointers find the middle and detect cycles.

=== Polynomial Representation and Addition Using Linked Lists
difficulty: medium
---
A polynomial like `5x³ + 4x² + 2` can be stored as a linked list with one node per **non-zero term**, holding the **coefficient**, the **exponent** and a `next` pointer. Terms are kept in **decreasing order of exponent**.

```c
struct term {
    int coeff;
    int exp;
    struct term *next;
};
```

```mermaid
flowchart LR
    P["P"] --> A["5 | 3"] --> B["4 | 2"] --> C["2 | 0 | NULL"]
```

An array indexed by exponent also works, but wastes space for sparse polynomials like `x¹⁰⁰⁰ + 1`.

### Addition algorithm (like merging two sorted lists)
Walk both lists with pointers `p` and `q`:
1. If `p->exp > q->exp`: copy `p`'s term to the result, advance `p`.
2. If `p->exp < q->exp`: copy `q`'s term, advance `q`.
3. If equal: add the coefficients; if the sum is non-zero, append a term with that sum; advance both.
4. When one list ends, copy the remaining terms of the other.

### Example
```text
P1 = 5x² + 4x + 2
P2 = 5x + 5
Sum = 5x² + 9x + 7
```

### Program
```c
#include <stdio.h>
#include <stdlib.h>

struct term { int coeff, exp; struct term *next; };

struct term *append(struct term *tail, int c, int e) {
    struct term *t = malloc(sizeof *t);
    t->coeff = c; t->exp = e; t->next = NULL;
    tail->next = t;
    return t;
}

struct term *add(struct term *p, struct term *q) {
    struct term dummy = {0, 0, NULL}, *tail = &dummy;
    while (p && q) {
        if (p->exp > q->exp)      { tail = append(tail, p->coeff, p->exp); p = p->next; }
        else if (p->exp < q->exp) { tail = append(tail, q->coeff, q->exp); q = q->next; }
        else {
            int s = p->coeff + q->coeff;
            if (s != 0) tail = append(tail, s, p->exp);
            p = p->next; q = q->next;
        }
    }
    for (; p; p = p->next) tail = append(tail, p->coeff, p->exp);
    for (; q; q = q->next) tail = append(tail, q->coeff, q->exp);
    return dummy.next;
}

struct term *build(int n, const int c[], const int e[]) {
    struct term dummy = {0, 0, NULL}, *tail = &dummy;
    for (int i = 0; i < n; i++) tail = append(tail, c[i], e[i]);
    return dummy.next;
}

void print(struct term *t) {
    for (; t; t = t->next) printf("%dx^%d%s", t->coeff, t->exp, t->next ? " + " : "\n");
}

int main(void) {
    int c1[] = {5, 4, 2}, e1[] = {2, 1, 0};
    int c2[] = {5, 5},    e2[] = {1, 0};
    print(add(build(3, c1, e1), build(2, c2, e2)));
    return 0;
}
```
```text
5x^2 + 9x^1 + 7x^0
```

Complexity: **O(m + n)** for polynomials with `m` and `n` terms.

**Multiplication:** multiply every term of P1 by every term of P2 (O(m·n) products) and combine terms with equal exponents.

**Key points:**
- One node per non-zero term: (coefficient, exponent, next), exponents decreasing.
- Addition is a merge: compare exponents; equal exponents add coefficients.
- Drop terms whose coefficients sum to zero.

=== Doubly Linked List
difficulty: medium
---
Each node of a **doubly linked list (DLL)** has two pointers: `prev` to the previous node and `next` to the next one. The list can be traversed in **both directions**.

```mermaid
flowchart LR
    N1["NULL | 10 | next"] <--> N2["prev | 20 | next"] <--> N3["prev | 30 | NULL"]
```

```c
struct dnode {
    int data;
    struct dnode *prev, *next;
};
```

### Advantages and costs vs a singly linked list
| Advantages | Costs |
|---|---|
| Backward traversal | One extra pointer per node |
| Delete a node in O(1) given only a pointer to it | Every insert/delete updates more pointers |
| Insert before a given node easily | |

### Insertion - four cases
```c
#include <stdio.h>
#include <stdlib.h>

struct dnode { int data; struct dnode *prev, *next; };

struct dnode *make(int x) {
    struct dnode *n = malloc(sizeof *n);
    n->data = x; n->prev = n->next = NULL;
    return n;
}

/* 1. Into an empty list: the new node is the head. */
/* 2. At the beginning */
struct dnode *insertFront(struct dnode *head, int x) {
    struct dnode *n = make(x);
    n->next = head;
    if (head) head->prev = n;
    return n;
}

/* 3. At the end */
struct dnode *insertEnd(struct dnode *head, int x) {
    struct dnode *n = make(x);
    if (!head) return n;
    struct dnode *p = head;
    while (p->next) p = p->next;
    p->next = n;
    n->prev = p;
    return head;
}

/* 4. After a given node p */
void insertAfter(struct dnode *p, int x) {
    struct dnode *n = make(x);
    n->next = p->next;
    n->prev = p;
    if (p->next) p->next->prev = n;
    p->next = n;
}

/* Delete a given node in O(1) */
struct dnode *deleteNode(struct dnode *head, struct dnode *d) {
    if (d->prev) d->prev->next = d->next;
    else head = d->next;                    /* d was the head */
    if (d->next) d->next->prev = d->prev;
    free(d);
    return head;
}

int main(void) {
    struct dnode *head = NULL;
    head = insertEnd(head, 20);
    head = insertFront(head, 10);
    head = insertEnd(head, 40);
    insertAfter(head->next, 30);            /* after 20 */
    head = deleteNode(head, head);          /* remove 10 */

    struct dnode *tail = head;
    for (struct dnode *p = head; p; p = p->next) { printf("%d ", p->data); tail = p; }
    printf("| backwards: ");
    for (struct dnode *p = tail; p; p = p->prev) printf("%d ", p->data);
    printf("\n");
    return 0;
}
```
```text
20 30 40 | backwards: 40 30 20
```

### Uses
Browser back/forward history, undo/redo, LRU caches (with a hash map), music playlists, and the `std::list` / `LinkedList` classes of C++ and Java.

**Key points:**
- Node = prev + data + next; traversable both ways.
- Deleting a known node is O(1) because its predecessor is `d->prev`.
- Insertion after `p` touches four pointers: `n->next`, `n->prev`, `p->next->prev`, `p->next`.

=== Circular Linked List
difficulty: medium
---
In a **circular linked list** the last node points back to the **first** node instead of `NULL`, so the list forms a ring. There is no natural end - traversal stops when we come back to the starting node.

```mermaid
flowchart LR
    A["10"] --> B["20"] --> C["30"] --> A
    L["last"] -.-> C
```

It is convenient to keep a pointer to the **last** node: then the first node is `last->next`, and both the front and the end are reachable in **O(1)**.

### Operations (singly circular, `last` pointer)
```c
#include <stdio.h>
#include <stdlib.h>

struct node { int data; struct node *next; };

struct node *addToEmpty(int x) {
    struct node *n = malloc(sizeof *n);
    n->data = x;
    n->next = n;                 /* points to itself */
    return n;                    /* the new last */
}

struct node *addBegin(struct node *last, int x) {
    if (!last) return addToEmpty(x);
    struct node *n = malloc(sizeof *n);
    n->data = x;
    n->next = last->next;        /* old first */
    last->next = n;
    return last;
}

struct node *addEnd(struct node *last, int x) {
    if (!last) return addToEmpty(x);
    struct node *n = malloc(sizeof *n);
    n->data = x;
    n->next = last->next;
    last->next = n;
    return n;                    /* the new node is the new last */
}

struct node *addAfter(struct node *last, int key, int x) {
    if (!last) return NULL;
    struct node *p = last->next;
    do {
        if (p->data == key) {
            struct node *n = malloc(sizeof *n);
            n->data = x;
            n->next = p->next;
            p->next = n;
            return p == last ? n : last;   /* inserting after last moves last */
        }
        p = p->next;
    } while (p != last->next);
    return last;                 /* key not found */
}

void traverse(struct node *last) {
    if (!last) { printf("List is empty\n"); return; }
    struct node *p = last->next;
    do {
        printf("%d ", p->data);
        p = p->next;
    } while (p != last->next);   /* stop when back at the first node */
    printf("\n");
}

int main(void) {
    struct node *last = NULL;
    last = addToEmpty(6);
    last = addBegin(last, 4);
    last = addBegin(last, 2);
    last = addEnd(last, 8);
    last = addEnd(last, 12);
    last = addAfter(last, 8, 10);
    traverse(last);
    return 0;
}
```
```text
2 4 6 8 10 12
```

Note the **do-while** in traversal: a `while (p != first)` loop would stop before printing anything.

### Applications
- **Round-robin CPU scheduling:** cycle through processes forever.
- Multiplayer games: whose turn is next.
- Circular buffers, the Josephus problem.
- **Circular doubly linked lists** (e.g. Fibonacci heaps) give O(1) access to both ends in both directions.

**Key points:**
- Last node points to the first; no `NULL` at the end.
- Keeping `last` gives O(1) insertion at both front and end.
- Traverse with do-while and stop when you return to the start.

=== Stack and Queue Using Linked Lists
difficulty: medium
---
Array-based stacks and queues have a fixed capacity. Linked-list versions grow until memory runs out, and every operation stays **O(1)**.

### Linked stack
The **head** of the list is the top: push = insert at the beginning, pop = delete from the beginning.
```c
#include <stdio.h>
#include <stdlib.h>

struct node { int data; struct node *next; };
struct node *top = NULL;

void push(int x) {
    struct node *n = malloc(sizeof *n);
    if (!n) { printf("Overflow: out of memory\n"); return; }
    n->data = x;
    n->next = top;
    top = n;
}

int pop(void) {
    if (!top) { printf("Underflow\n"); return -1; }
    struct node *t = top;
    int x = t->data;
    top = top->next;
    free(t);
    return x;
}
```

### Linked queue
Keep **two** pointers: `front` (delete here) and `rear` (insert here).
```c
struct node *front = NULL, *rear = NULL;

void enqueue(int x) {
    struct node *n = malloc(sizeof *n);
    n->data = x;
    n->next = NULL;
    if (!rear) front = rear = n;        /* empty queue */
    else { rear->next = n; rear = n; }
}

int dequeue(void) {
    if (!front) { printf("Underflow\n"); return -1; }
    struct node *t = front;
    int x = t->data;
    front = front->next;
    if (!front) rear = NULL;            /* queue became empty */
    free(t);
    return x;
}

int main(void) {
    push(1); push(2); push(3);
    int a = pop();
    int b = pop();
    printf("%d %d\n", a, b);
    enqueue(1); enqueue(2); enqueue(3);
    a = dequeue();
    b = dequeue();
    printf("%d %d\n", a, b);
    return 0;
}
```
```text
3 2
1 2
```
Each result is stored in its own statement first: in `printf("%d %d", pop(), pop())` the order in which C evaluates the two calls is unspecified.

### Why not insert at the tail for a stack?
Popping from the tail of a singly linked list needs the node **before** the tail, which takes O(n) to find. Using the head keeps both operations O(1).

### Comparison
| | Array | Linked list |
|---|---|---|
| Capacity | Fixed (`MAX`) | Limited only by memory |
| Overflow | When full | Only if `malloc` fails |
| Memory per element | Data only | Data + pointer |
| Operation time | O(1) | O(1) |

**Key points:**
- Linked stack: push/pop at the head.
- Linked queue: enqueue at `rear`, dequeue at `front`; reset `rear` when the queue empties.
- No fixed capacity; overflow only when memory allocation fails.

=== Memory Allocation, Free Lists and Garbage Collection
difficulty: medium
---
### Static vs dynamic allocation
| Static (compile-time) | Dynamic (run-time) |
|---|---|
| Size fixed in the source (`int a[100];`) | Size decided while running (`malloc(n * sizeof(int))`) |
| Global/static data area or the stack | The **heap** |
| Freed automatically | Must be freed by the programmer (in C) |
| Fast, but may waste memory | Flexible, but slower and can leak |

### C allocation functions (`<stdlib.h>`)
| Function | Purpose |
|---|---|
| `malloc(size)` | Allocates `size` bytes, contents uninitialised. Returns `NULL` on failure. |
| `calloc(n, size)` | Allocates `n × size` bytes, **zero-initialised**. |
| `realloc(p, size)` | Resizes a block, possibly moving it. |
| `free(p)` | Releases the block. |

```c
int *a = malloc(n * sizeof *a);
if (a == NULL) { /* handle out of memory */ }
/* ... use a[0..n-1] ... */
free(a);
a = NULL;          /* avoid a dangling pointer */
```

### The free storage list (AVAIL list)
Classic textbooks model the heap as a pool of nodes. Unused nodes are chained into a linked list called the **AVAIL list** (free list).
- **Allocate a node:** take the first node from AVAIL (`new = AVAIL; AVAIL = AVAIL->next`). If AVAIL is `NULL`, it is **overflow**.
- **Free a node:** put it back at the front of AVAIL (`p->next = AVAIL; AVAIL = p`).
- Deleting from an empty data structure is **underflow**.

### Garbage collection
Memory that is no longer reachable but has not been returned is **garbage**. Two ways to reclaim it:
1. **Explicit freeing** by the programmer (C's `free`). Mistakes cause **memory leaks** (never freed) or **dangling pointers** (used after free).
2. **Automatic garbage collection** (Java, Python, C#). A common method is **mark-and-sweep**:
   - *Mark:* starting from the roots (globals, stack variables), mark every reachable node.
   - *Sweep:* scan all memory and return every unmarked node to the free list.
   The collector usually runs when free memory is low, so the program pauses briefly.

Python mainly uses **reference counting** (free a block when its count drops to 0) plus a cycle detector.

### Fragmentation and compaction
- **External fragmentation:** enough total free memory exists, but it is split into small non-adjacent holes, so a large request fails.
- **Internal fragmentation:** a block is larger than requested; the extra space inside it is wasted.
- **Compaction:** move the allocated blocks together so all free space forms one large block (pointers must then be updated).

### Allocation strategies for variable-size blocks
| Strategy | Picks |
|---|---|
| First fit | The first hole big enough (fast) |
| Best fit | The smallest hole big enough (least leftover, but many tiny holes) |
| Worst fit | The largest hole |

**Key points:**
- Static memory is fixed at compile time; dynamic memory comes from the heap at run time.
- AVAIL list = linked list of free nodes; empty AVAIL on allocation = overflow.
- Mark-and-sweep: mark reachable nodes, sweep the rest into the free list; compaction fixes external fragmentation.

=== Trees and Binary Tree Terminology
difficulty: easy
---
A **tree** is a non-linear, hierarchical structure made of **nodes** connected by **edges**, with one special node, the **root**, and no cycles. A tree with `n` nodes has exactly **n − 1 edges**.

A **binary tree** is a tree in which every node has **at most two children**, called the **left child** and the **right child**.

```mermaid
flowchart TB
    A((A)) --> B((B))
    A --> C((C))
    B --> D((D))
    B --> E((E))
    C --> F((F))
    C --> G((G))
```

### Terminology (using the tree above)
| Term | Meaning | Example |
|---|---|---|
| Root | The topmost node, no parent | A |
| Parent / child | A node and the nodes directly below it | B is the parent of D and E |
| Siblings | Children of the same parent | D and E |
| Leaf (external node) | A node with no children | D, E, F, G |
| Internal node | A node with at least one child | A, B, C |
| Degree of a node | Number of children | deg(B) = 2, deg(D) = 0 |
| Ancestors / descendants | Nodes on the path up to the root / all nodes below | Ancestors of E: B, A |
| Level | Root is level 0, its children level 1, ... | F is at level 2 |
| Depth of a node | Number of edges from the root | depth(F) = 2 |
| Height of a node | Number of edges on the longest path down to a leaf | height(B) = 1 |
| Height of the tree | Height of the root | 2 |
| Subtree | A node with all its descendants | B, D, E |
| Path | Sequence of nodes joined by edges | A → C → G |

(Some books count height in nodes rather than edges, which makes every height one larger. State your convention in an exam.)

### Binary tree properties
With the root at level 0 and height counted in edges:
- Maximum nodes at level `l`: **2ˡ**.
- Maximum nodes in a binary tree of height `h`: **2ʰ⁺¹ − 1**.
- Minimum height of a binary tree with `n` nodes: **⌈log₂(n + 1)⌉ − 1**.
- Maximum height with `n` nodes: **n − 1** (a skewed tree, a "linked list").
- In any binary tree, **leaves = (nodes with two children) + 1**: `n₀ = n₂ + 1`.

### Linked representation in C
```c
struct tnode {
    int data;
    struct tnode *left, *right;
};
```

**Key points:**
- A tree with n nodes has n − 1 edges and no cycles.
- Binary tree: at most two children (left, right).
- Max nodes of height h = 2ʰ⁺¹ − 1; leaves = full nodes + 1.

=== Types of Binary Trees and Their Representation
difficulty: medium
---
### Types
| Type | Definition |
|---|---|
| **Strictly (full/proper) binary tree** | Every node has **0 or 2** children. With `L` leaves it has exactly `2L − 1` nodes. |
| **Perfect binary tree** | Every internal node has 2 children and **all leaves are at the same level**. Height h ⇒ 2ʰ⁺¹ − 1 nodes. |
| **Complete binary tree** | Every level is full **except possibly the last**, which is filled **from left to right**. |
| **Skewed tree** | Every node has only a left child (left-skewed) or only a right child (right-skewed). |
| **Balanced binary tree** | For every node, the heights of the two subtrees differ by at most 1 (e.g. AVL). |

> Older Indian textbooks (and these notes) use **"complete binary tree"** for what is called *perfect* above, and **"almost complete binary tree"** for the left-filled *complete* tree. The ideas are the same; only the names differ.

```text
   Strictly binary          Complete (almost complete)       Perfect
        A                          A                            A
       / \                        / \                          / \
      B   C                      B   C                        B   C
         / \                    / \  /                       / \ / \
        D   E                  D  E F                       D  E F  G
```

### Array (sequential) representation
Store the nodes level by level, left to right. With **0-based** indexing, the node at index `k` has:
- left child at **2k + 1**
- right child at **2k + 2**
- parent at **⌊(k − 1) / 2⌋**

With **1-based** indexing: children at `2k` and `2k + 1`, parent at `⌊k / 2⌋`.

```text
Tree A(B(D,E), C(F,G))   ->   index: 0 1 2 3 4 5 6
                              value: A B C D E F G
```

- Perfect for **complete** trees (no gaps) - this is how a **heap** is stored.
- Wasteful for skewed trees: a right-skewed tree of height h needs an array of size 2ʰ⁺¹ − 1 for only h + 1 nodes.

### Linked representation
Each node holds `data`, `left` and `right`. A tree of `N` nodes has `2N` pointer fields, but only `N − 1` of them are used (one per edge), so there are **N + 1 NULL links**. **Threaded binary trees** reuse those NULL links to point to the in-order predecessor/successor, allowing traversal without a stack.

| | Array | Linked |
|---|---|---|
| Find parent | O(1) via index | Needs an extra parent pointer |
| Memory | Wasted on gaps | 2 pointers per node |
| Insert/delete | Awkward | Easy |
| Best for | Complete trees, heaps | General trees |

**Key points:**
- Strictly binary: 0 or 2 children; complete: left-filled last level; perfect: all levels full.
- Array form (0-based): children 2k+1 and 2k+2, parent (k−1)/2.
- N nodes in linked form ⇒ N + 1 NULL pointers.

=== Binary Tree Traversals
difficulty: medium
---
A **traversal** visits every node exactly once. For the tree

```mermaid
flowchart TB
    A((A)) --> B((B))
    A --> C((C))
    B --> D((D))
    B --> E((E))
    C --> F((F))
    C --> G((G))
```

| Traversal | Order | Result |
|---|---|---|
| **Preorder** | Root, Left, Right | A B D E C F G |
| **Inorder** | Left, Root, Right | D B E A F C G |
| **Postorder** | Left, Right, Root | D E B F G C A |
| **Level order** | Level by level, left to right | A B C D E F G |

### Recursive implementations - O(n) time, O(h) stack space
```c
#include <stdio.h>
#include <stdlib.h>

struct tnode { char data; struct tnode *left, *right; };

struct tnode *node(char d, struct tnode *l, struct tnode *r) {
    struct tnode *n = malloc(sizeof *n);
    n->data = d; n->left = l; n->right = r;
    return n;
}

void preorder(struct tnode *t)  { if (t) { printf("%c ", t->data); preorder(t->left); preorder(t->right); } }
void inorder(struct tnode *t)   { if (t) { inorder(t->left); printf("%c ", t->data); inorder(t->right); } }
void postorder(struct tnode *t) { if (t) { postorder(t->left); postorder(t->right); printf("%c ", t->data); } }

void levelorder(struct tnode *root) {
    struct tnode *q[100];
    int front = 0, rear = 0;
    if (root) q[rear++] = root;
    while (front < rear) {
        struct tnode *t = q[front++];
        printf("%c ", t->data);
        if (t->left)  q[rear++] = t->left;
        if (t->right) q[rear++] = t->right;
    }
}

int main(void) {
    struct tnode *root = node('A',
        node('B', node('D', NULL, NULL), node('E', NULL, NULL)),
        node('C', node('F', NULL, NULL), node('G', NULL, NULL)));
    preorder(root);   printf("\n");
    inorder(root);    printf("\n");
    postorder(root);  printf("\n");
    levelorder(root); printf("\n");
    return 0;
}
```
```text
A B D E C F G 
D B E A F C G 
D E B F G C A 
A B C D E F G 
```

Level order uses a **queue** (it is BFS); pre/in/post-order are depth-first and use a **stack** (the call stack, or an explicit one when written iteratively).

### Iterative inorder with an explicit stack
```c
void inorderIter(struct tnode *root) {
    struct tnode *st[100];
    int top = -1;
    struct tnode *cur = root;
    while (cur || top != -1) {
        while (cur) { st[++top] = cur; cur = cur->left; }   /* go far left */
        cur = st[top--];
        printf("%c ", cur->data);
        cur = cur->right;
    }
}
```

### Rebuilding a tree from traversals
- **Inorder + preorder** or **inorder + postorder** uniquely determine a binary tree: the first preorder (or last postorder) element is the root; its position in the inorder sequence splits the left and right subtrees.
- **Preorder + postorder** alone do **not** (except for strictly binary trees).

*Example:* preorder `A B D E C F`, inorder `D B E A F C` → root A; left subtree inorder `D B E` (root B, children D, E); right subtree inorder `F C` (root C, left child F).

**Key points:**
- Pre = Root-L-R, In = L-Root-R, Post = L-R-Root, Level = BFS with a queue.
- All traversals are O(n).
- Inorder plus one of pre/post rebuilds the tree uniquely.

=== Expression Trees
difficulty: medium
---
An **expression tree** is a binary tree for an arithmetic expression:
- **Leaves** are operands (variables or constants).
- **Internal nodes** are operators; the left and right subtrees are the operator's operands.

For `(a + b) * (c - d)`:
```mermaid
flowchart TB
    M(("*")) --> P(("+"))
    M --> S(("-"))
    P --> A((a))
    P --> B((b))
    S --> C((c))
    S --> D((d))
```

### Traversals give the three notations
| Traversal | Result |
|---|---|
| Preorder | `* + a b - c d` (prefix) |
| Inorder | `a + b * c - d` (infix - add parentheses around each subtree to keep the meaning) |
| Postorder | `a b + c d - *` (postfix) |

Operator precedence is encoded in the **shape** of the tree: lower nodes are evaluated first, so no parentheses are needed.

### Building an expression tree from postfix
Scan the postfix expression left to right with a **stack of tree pointers**:
1. Operand → create a leaf node and push it.
2. Operator → pop **two** nodes; the first popped becomes the **right** child, the second the **left** child; create the operator node and push it.
3. At the end the stack holds the root.

```c
#include <stdio.h>
#include <stdlib.h>
#include <ctype.h>

struct tnode { char data; struct tnode *left, *right; };

struct tnode *make(char c, struct tnode *l, struct tnode *r) {
    struct tnode *n = malloc(sizeof *n);
    n->data = c; n->left = l; n->right = r;
    return n;
}

struct tnode *fromPostfix(const char *s) {
    struct tnode *st[100];
    int top = -1;
    for (int i = 0; s[i]; i++) {
        if (isalnum((unsigned char)s[i])) st[++top] = make(s[i], NULL, NULL);
        else {
            struct tnode *r = st[top--], *l = st[top--];
            st[++top] = make(s[i], l, r);
        }
    }
    return st[top];
}

int eval(struct tnode *t) {
    if (isdigit((unsigned char)t->data)) return t->data - '0';
    int a = eval(t->left), b = eval(t->right);
    switch (t->data) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        default:  return a / b;
    }
}

void infix(struct tnode *t) {
    if (!t->left) { printf("%c", t->data); return; }
    printf("("); infix(t->left); printf(" %c ", t->data); infix(t->right); printf(")");
}

int main(void) {
    struct tnode *root = fromPostfix("35+82-*");    /* (3 + 5) * (8 - 2) */
    infix(root);
    printf(" = %d\n", eval(root));
    return 0;
}
```
```text
((3 + 5) * (8 - 2)) = 48
```

Evaluation is a **postorder** traversal: evaluate both children, then apply the operator.

**Key points:**
- Leaves = operands, internal nodes = operators.
- Preorder → prefix, inorder → infix, postorder → postfix.
- Build from postfix with a stack: pop right child first, then left.

=== Binary Search Trees
difficulty: medium
---
A **binary search tree (BST)** is a binary tree where, for every node:
- all keys in the **left** subtree are **smaller** than the node's key, and
- all keys in the **right** subtree are **larger**.

Consequence: an **inorder traversal of a BST visits the keys in sorted order**.

```mermaid
flowchart TB
    N50((50)) --> N30((30))
    N50 --> N70((70))
    N30 --> N20((20))
    N30 --> N40((40))
    N70 --> N60((60))
    N70 --> N80((80))
```

### Search, insert and delete
```c
#include <stdio.h>
#include <stdlib.h>

struct tnode { int key; struct tnode *left, *right; };

struct tnode *search(struct tnode *root, int key) {
    while (root && root->key != key)
        root = key < root->key ? root->left : root->right;
    return root;                                /* NULL if absent */
}

struct tnode *insert(struct tnode *root, int key) {
    if (!root) {
        struct tnode *n = malloc(sizeof *n);
        n->key = key; n->left = n->right = NULL;
        return n;
    }
    if (key < root->key)      root->left  = insert(root->left, key);
    else if (key > root->key) root->right = insert(root->right, key);
    return root;                                /* duplicates ignored */
}

struct tnode *minNode(struct tnode *t) {
    while (t->left) t = t->left;
    return t;
}

struct tnode *delete(struct tnode *root, int key) {
    if (!root) return NULL;
    if (key < root->key)      root->left  = delete(root->left, key);
    else if (key > root->key) root->right = delete(root->right, key);
    else {
        if (!root->left)  { struct tnode *r = root->right; free(root); return r; }   /* 0 or 1 child */
        if (!root->right) { struct tnode *l = root->left;  free(root); return l; }
        struct tnode *s = minNode(root->right);           /* 2 children: inorder successor */
        root->key = s->key;
        root->right = delete(root->right, s->key);
    }
    return root;
}

void inorder(struct tnode *t) { if (t) { inorder(t->left); printf("%d ", t->key); inorder(t->right); } }

int main(void) {
    int keys[] = {50, 30, 70, 20, 40, 60, 80};
    struct tnode *root = NULL;
    for (int i = 0; i < 7; i++) root = insert(root, keys[i]);
    inorder(root); printf("\n");
    printf("40 %s\n", search(root, 40) ? "found" : "not found");
    root = delete(root, 50);                     /* root with two children */
    inorder(root); printf("| new root %d\n", root->key);
    return 0;
}
```
```text
20 30 40 50 60 70 80 
40 found
20 30 40 60 70 80 | new root 60
```

### The three deletion cases
1. **Leaf:** just remove it.
2. **One child:** link the parent directly to that child.
3. **Two children:** replace the key with its **inorder successor** (smallest key in the right subtree) - or the inorder predecessor - and then delete that node, which has at most one child.

### Complexity
| Operation | Average (random keys) | Worst (skewed) |
|---|---|---|
| Search / insert / delete | O(log n) | **O(n)** |

Inserting already-sorted keys (10, 20, 30, 40, ...) produces a **right-skewed** tree - effectively a linked list. **Self-balancing** BSTs (AVL, red-black) keep the height O(log n).

- Minimum key: keep going left. Maximum key: keep going right.

**Key points:**
- Left < node < right, recursively; inorder gives sorted order.
- Delete with two children: copy the inorder successor, then delete it.
- O(h) operations: O(log n) when balanced, O(n) when skewed.

=== AVL Trees and Rotations
difficulty: hard
---
An **AVL tree** (Adelson-Velsky and Landis, 1962) is a **self-balancing BST**. Every node stores a **balance factor**:

```text
balance factor = height(left subtree) − height(right subtree)
```

In an AVL tree every node's balance factor is **−1, 0 or +1**. This guarantees a height of O(log n) (at most about 1.44 log₂ n), so search, insert and delete are all **O(log n)** in the worst case.

### Restoring balance: rotations
After an insertion, walk back up towards the root. The first node whose balance factor becomes **+2 or −2** is rebalanced with one of four cases, named after the path from that node to the newly inserted node:

| Case | Where the new key went | Fix |
|---|---|---|
| **LL** | Left subtree of the left child | Single **right** rotation |
| **RR** | Right subtree of the right child | Single **left** rotation |
| **LR** | Right subtree of the left child | Left rotation on the child, then right rotation on the node |
| **RL** | Left subtree of the right child | Right rotation on the child, then left rotation on the node |

### Examples
```text
RR case: insert 10, 20, 30        LL case: insert 30, 20, 10
  10 (bf -2)                          30 (bf +2)
    \                                /
     20          left rotate        20           right rotate
       \         at 10  ->         /             at 30  ->
        30            20          10                   20
                     /  \                             /  \
                   10    30                         10    30

LR case: insert 30, 10, 20
  30 (bf +2)        30               20
  /                 /               /  \
10        ->      20       ->     10    30
  \              /
   20          10
  (left rotate 10)   (right rotate 30)
```

### Rotation code
```c
struct avl { int key, height; struct avl *left, *right; };

int h(struct avl *n) { return n ? n->height : 0; }
int max(int a, int b) { return a > b ? a : b; }
void update(struct avl *n) { n->height = 1 + max(h(n->left), h(n->right)); }

struct avl *rotateRight(struct avl *y) {
    struct avl *x = y->left;
    y->left = x->right;     /* x's right subtree moves under y */
    x->right = y;
    update(y); update(x);
    return x;               /* new subtree root */
}

struct avl *rotateLeft(struct avl *x) {
    struct avl *y = x->right;
    x->right = y->left;
    y->left = x;
    update(x); update(y);
    return y;
}
```
(Here a node's height counts nodes, with an empty tree having height 0.)

A rotation changes only a constant number of pointers, so it is **O(1)**, and it **keeps the BST ordering**. One rotation (single or double) fixes an insertion; a deletion may need rotations at several ancestors, up to O(log n).

### AVL vs red-black trees
| AVL | Red-black |
|---|---|
| Stricter balance → faster lookups | Looser balance → fewer rotations on insert/delete |
| Good for read-heavy workloads | Used by `std::map`, Java `TreeMap`, Linux scheduler |

**Key points:**
- Balance factor = height(left) − height(right), must be in {−1, 0, +1}.
- LL → right rotation, RR → left rotation, LR/RL → double rotations.
- Height O(log n) ⇒ guaranteed O(log n) search/insert/delete.

=== B-Trees and B+ Trees
difficulty: hard
---
Databases and file systems store indexes on **disk**, where reading one block (a page) costs far more than many comparisons in memory. A binary tree of a million keys has height ~20 → 20 disk reads per lookup. **B-trees** are short, wide, balanced search trees: each node fills one disk block and has **hundreds of children**, so the height stays at 3–4 for millions of keys.

### B-tree of order m (maximum m children)
- Every node has at most **m children** and **m − 1 keys**, kept sorted.
- Every node except the root has at least **⌈m/2⌉ children** (so it is at least half full).
- The root has at least 2 children (unless it is a leaf).
- **All leaves are at the same level** - the tree is always perfectly height-balanced.
- Keys **and their data** may live in any node.

### B+ tree
A B+ tree is the variant used by almost every database index (MySQL InnoDB, PostgreSQL, file systems such as NTFS and ext4 directories):
- **Internal nodes hold only keys** used to guide the search (an index).
- **All data records (or pointers to them) are in the leaves.**
- **Leaves are linked** in a list, left to right.

| | B-tree | B+ tree |
|---|---|---|
| Data stored in | All nodes | Leaves only |
| Duplicate keys | No | Keys repeated in internal nodes |
| Range query (`BETWEEN 10 AND 50`) | Tree traversal | Find 10, then follow leaf links |
| Fan-out | Lower | **Higher** (internal nodes have no data) |
| Every search ends at | Any level | Always a leaf (uniform cost) |

### B+ tree of order d (the database-textbook convention)
- Each node except the root holds between **d and 2d keys** (it is at least half full).
- The root holds between 1 and 2d keys.
- An internal node with `k` keys has `k + 1` children.

**Choosing d from the block size.** With 4096-byte pages, 6-byte keys and 4-byte pointers, an internal node with 2d keys and 2d + 1 pointers must fit in a page:
```text
2d × 6 + (2d + 1) × 4 ≤ 4096   =>   20d + 4 ≤ 4096   =>   d ≤ 204.6   =>   d = 204
```
Each node then has up to 409 children, so three levels index more than 409³ ≈ 68 million entries.

### Insertion (d = 2: at most 4 keys per node)
1. Search down to the correct leaf and insert the key in sorted position.
2. If the leaf now has 2d + 1 = 5 keys, **split** it: the first d keys stay, the remaining d + 1 go to a new leaf, and the **first key of the new leaf is copied up** into the parent.
3. If the parent overflows, split it too, but for an **internal** node the middle key is **moved up** (not copied).
4. If the root splits, a new root is created - the tree grows **at the top**, which is why all leaves stay at the same depth.

```text
Leaf [5 10 15 20], insert 25 -> [5 10 15 20 25] overflows
Split: [5 10] and [15 20 25]; copy 15 into the parent

            [15]
           /    \
   [5 10] <-> [15 20 25]        (leaves linked)
```

### Deletion
1. Remove the key from its leaf.
2. If the leaf still has at least d keys, stop.
3. Otherwise **redistribute**: borrow a key from an adjacent sibling that has more than d keys, and update the separator key in the parent.
4. If both siblings have exactly d keys, **merge** the leaf with a sibling and delete the separator from the parent. The parent may then underflow and the process repeats upwards; if the root is left with no keys, the tree shrinks by one level.

### Complexity
Search, insert and delete are **O(log n)** - precisely O(log_d n) block reads, which is tiny because d is in the hundreds.

**Key points:**
- B-trees are balanced, wide trees designed to minimise disk reads; all leaves are at the same level.
- B+ trees keep data only in linked leaves → high fan-out and fast range queries.
- Leaf split copies the separator up; internal split moves it up; the tree grows at the root.

=== Graphs: Terminology and Properties
difficulty: easy
---
A **graph** `G = (V, E)` is a set of **vertices** (nodes) `V` and a set of **edges** `E`, each edge joining two vertices. Unlike a tree, a graph may have cycles, several components, and no root. Graphs model road maps, computer networks, social networks, course prerequisites and web links.

### Terminology
| Term | Meaning |
|---|---|
| **Undirected graph** | Edges have no direction: (u, v) = (v, u) |
| **Directed graph (digraph)** | Edges are arrows: ⟨u, v⟩ goes from u to v |
| **Weighted graph** | Each edge has a cost / length |
| **Adjacent vertices** | Joined by an edge |
| **Degree** | Number of edges at a vertex. In a digraph: **in-degree** (arrows in) and **out-degree** (arrows out) |
| **Path** | Sequence of vertices joined by edges; **simple** if no vertex repeats |
| **Cycle** | A path that starts and ends at the same vertex |
| **Connected graph** | A path exists between every pair of vertices (undirected) |
| **Strongly connected** | In a digraph, a directed path exists from every vertex to every other |
| **Complete graph** | Every pair of vertices is adjacent |
| **Self-loop / multi-edge** | Edge from a vertex to itself / two edges between the same pair; a **simple graph** has neither |
| **Acyclic graph** | No cycles. A **DAG** is a directed acyclic graph. |
| **Tree** | A connected acyclic undirected graph (n vertices, n − 1 edges) |
| **Subgraph / spanning tree** | Part of a graph / a tree containing all its vertices |

### Important properties (simple graph, n vertices, m edges)
- **Handshaking lemma:** **Σ deg(v) = 2m** - each edge adds 1 to the degree of both its endpoints. So the number of odd-degree vertices is always **even**.
- In a digraph: Σ in-degree = Σ out-degree = m.
- Maximum edges: **n(n − 1)/2** undirected, **n(n − 1)** directed. A complete graph Kₙ reaches this bound.
- A connected graph needs at least **n − 1** edges; a connected graph with exactly n − 1 edges is a tree.
- A graph is **sparse** when m is close to n, and **dense** when m is close to n².

*Example:* a simple graph with degrees 3, 3, 2, 2, 2 has Σdeg = 12, so m = 6 edges.

**Key points:**
- G = (V, E); directed or undirected, weighted or unweighted.
- Σdeg(v) = 2m; the number of odd-degree vertices is even.
- Max edges = n(n−1)/2 (undirected); a tree has n − 1 edges.

=== Graph Representation: Adjacency Matrix and Adjacency List
difficulty: easy
---
Take the undirected graph with edges 0–1, 0–2, 1–2, 1–3, 2–4, 3–4:

```mermaid
flowchart LR
    0((0)) --- 1((1))
    0 --- 2((2))
    1 --- 2
    1 --- 3((3))
    2 --- 4((4))
    3 --- 4
```

### Adjacency matrix
An `n × n` matrix where `adj[i][j] = 1` (or the edge weight) if there is an edge from i to j, else 0.
```text
     0 1 2 3 4
0  [ 0 1 1 0 0 ]
1  [ 1 0 1 1 0 ]
2  [ 1 1 0 0 1 ]
3  [ 0 1 0 0 1 ]
4  [ 0 0 1 1 0 ]
```
- For an undirected graph the matrix is **symmetric**; row sum = degree.
- For a digraph, row sum = out-degree and column sum = in-degree.

### Adjacency list
An array of `n` lists; list `i` contains the neighbours of vertex i.
```text
0: 1 -> 2
1: 0 -> 2 -> 3
2: 0 -> 1 -> 4
3: 1 -> 4
4: 2 -> 3
```
An undirected graph with m edges has **2m** list entries (each edge appears twice).

```c
struct edge { int to; struct edge *next; };
struct edge *adj[MAXV];                       /* adj[u] = head of u's list */

void addEdge(int u, int v) {                  /* undirected: add both ways */
    struct edge *a = malloc(sizeof *a); a->to = v; a->next = adj[u]; adj[u] = a;
    struct edge *b = malloc(sizeof *b); b->to = u; b->next = adj[v]; adj[v] = b;
}
```

### Comparison
| | Adjacency matrix | Adjacency list |
|---|---|---|
| Space | **O(V²)** | **O(V + E)** |
| Is (u, v) an edge? | **O(1)** | O(deg(u)) |
| Visit all neighbours of u | O(V) | **O(deg(u))** |
| BFS / DFS over the whole graph | O(V²) | **O(V + E)** |
| Add an edge | O(1) | O(1) |
| Best for | Dense graphs, quick edge lookups (e.g. Floyd–Warshall) | Sparse graphs (most real graphs) |

Another option is an **edge list** - just an array of (u, v, w) triples - used by Kruskal's MST algorithm.

**Key points:**
- Matrix: O(V²) space, O(1) edge test; symmetric for undirected graphs.
- List: O(V + E) space, fast neighbour iteration; the default choice for sparse graphs.
- Traversals cost O(V²) with a matrix and O(V + E) with lists.

=== Graph Traversal: BFS and DFS
difficulty: medium
---
Both traversals visit every vertex reachable from a start vertex exactly once, using a `visited[]` array to avoid looping forever around cycles.

| | Breadth-First Search (BFS) | Depth-First Search (DFS) |
|---|---|---|
| Strategy | Visit all neighbours first, then their neighbours (level by level) | Go as deep as possible along one path, then backtrack |
| Data structure | **Queue** | **Stack** (explicit or the recursion stack) |
| Shortest path in an unweighted graph | **Yes** (fewest edges) | No |
| Typical uses | Shortest paths, level order, web crawlers, peer-to-peer search | Cycle detection, topological sort, connected components, maze solving |
| Time | O(V + E) with lists, O(V²) with a matrix | same |

### Example graph
Edges: 0–1, 0–2, 1–3, 1–4, 2–4 (neighbours visited in increasing order).

```c
#include <stdio.h>
#define N 5

int adj[N][N];
int visited[N];

void bfs(int s) {
    int q[N], front = 0, rear = 0;
    int seen[N] = {0};
    seen[s] = 1;
    q[rear++] = s;
    while (front < rear) {
        int u = q[front++];
        printf("%d ", u);
        for (int v = 0; v < N; v++)
            if (adj[u][v] && !seen[v]) {
                seen[v] = 1;           /* mark when enqueued, not when dequeued */
                q[rear++] = v;
            }
    }
    printf("\n");
}

void dfs(int u) {
    visited[u] = 1;
    printf("%d ", u);
    for (int v = 0; v < N; v++)
        if (adj[u][v] && !visited[v]) dfs(v);
}

int main(void) {
    int edges[][2] = {{0,1},{0,2},{1,3},{1,4},{2,4}};
    for (int i = 0; i < 5; i++) {
        adj[edges[i][0]][edges[i][1]] = 1;
        adj[edges[i][1]][edges[i][0]] = 1;
    }
    printf("BFS: "); bfs(0);
    printf("DFS: "); dfs(0); printf("\n");
    return 0;
}
```
```text
BFS: 0 1 2 3 4 
DFS: 0 1 3 4 2 
```

DFS trace: 0 → 1 → 3 (dead end except 1) → back to 1 → 4 → 2 (all neighbours of 2 visited) → backtrack to the start.

### Iterative DFS with an explicit stack
Push the start vertex. Repeatedly pop a vertex; if it is unvisited, visit it and push its unvisited neighbours. (Push neighbours in reverse order if you want the same order as the recursive version.)

### Connected components
Run BFS/DFS from every still-unvisited vertex; each run discovers one component. The number of runs = number of connected components.

**Key points:**
- BFS uses a queue and finds shortest paths in unweighted graphs; DFS uses a stack and backtracks.
- Both are O(V + E) with adjacency lists.
- Mark a vertex visited when it is first discovered to avoid duplicates.

=== Topological Sorting
difficulty: medium
---
A **topological ordering** of a **directed acyclic graph (DAG)** is a linear order of its vertices such that for every edge `u → v`, **u comes before v**. It answers "in what order can I do these tasks?" when some tasks depend on others: course prerequisites, build systems (`make`), package installation, spreadsheet recalculation.

- It exists **only for DAGs** - a cycle means there is no valid order.
- It is usually **not unique**.

### Example
Edges: 5 → 2, 5 → 0, 4 → 0, 4 → 1, 2 → 3, 3 → 1.
```mermaid
flowchart LR
    5((5)) --> 2((2))
    5 --> 0((0))
    4((4)) --> 0
    4 --> 1((1))
    2 --> 3((3))
    3 --> 1
```
Valid orders include `5 4 2 3 1 0` and `4 5 2 3 1 0`.

### Method 1: DFS + stack
Run DFS; **after** all of a vertex's descendants are finished, push the vertex on a stack. Popping the stack gives a topological order (reverse postorder).

```c
#include <stdio.h>
#define N 6

int adj[N][N], visited[N], stack[N], top = -1;

void dfs(int u) {
    visited[u] = 1;
    for (int v = 0; v < N; v++)
        if (adj[u][v] && !visited[v]) dfs(v);
    stack[++top] = u;               /* push after all descendants */
}

int main(void) {
    int e[][2] = {{5,2},{5,0},{4,0},{4,1},{2,3},{3,1}};
    for (int i = 0; i < 6; i++) adj[e[i][0]][e[i][1]] = 1;
    for (int u = 0; u < N; u++)
        if (!visited[u]) dfs(u);
    while (top >= 0) printf("%d ", stack[top--]);
    printf("\n");
    return 0;
}
```
```text
5 4 2 3 1 0 
```

### Method 2: Kahn's algorithm (BFS on in-degrees)
1. Compute the in-degree of every vertex.
2. Enqueue all vertices with in-degree 0.
3. Dequeue `u`, output it, and decrement the in-degree of each neighbour; enqueue any neighbour that drops to 0.
4. If fewer than V vertices were output, the graph has a **cycle**.

For the example, Kahn's algorithm gives `4 5 0 2 3 1` (also valid).

Both methods run in **O(V + E)**.

**Key points:**
- Only DAGs have a topological order; for every edge u → v, u comes first.
- DFS method: push a vertex after finishing it, then pop everything.
- Kahn's method repeatedly removes in-degree-0 vertices and also detects cycles.

=== All-Pairs Shortest Paths: Floyd–Warshall
difficulty: hard
---
**Floyd–Warshall** finds the shortest distance between **every pair** of vertices in a weighted graph. It works with **negative edge weights** (but not negative cycles) and is a classic **dynamic programming** algorithm.

### Idea
Let `dist[i][j]` be the best distance found so far. For each vertex `k` in turn, allow `k` to be used as an intermediate stop:
```text
dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])
```
After processing k = 0, 1, ..., n−1, every path through any set of intermediate vertices has been considered.

- Initialise `dist[i][i] = 0`, `dist[i][j] = w(i, j)` for each edge, and **INF** where there is no edge.
- **k must be the outermost loop.**

### Program
```c
#include <stdio.h>
#define V 4
#define INF 99999

int main(void) {
    int dist[V][V] = {
        {0,   5,   INF, 10 },
        {INF, 0,   3,   INF},
        {INF, INF, 0,   1  },
        {INF, INF, INF, 0  }
    };
    for (int k = 0; k < V; k++)
        for (int i = 0; i < V; i++)
            for (int j = 0; j < V; j++)
                if (dist[i][k] != INF && dist[k][j] != INF &&
                    dist[i][k] + dist[k][j] < dist[i][j])
                    dist[i][j] = dist[i][k] + dist[k][j];

    for (int i = 0; i < V; i++) {
        for (int j = 0; j < V; j++)
            if (dist[i][j] == INF) printf("%7s", "INF");
            else printf("%7d", dist[i][j]);
        printf("\n");
    }
    return 0;
}
```
```text
      0      5      8      9
    INF      0      3      4
    INF    INF      0      1
    INF    INF    INF      0
```

The path 0 → 3 improves from 10 (direct) to 9 (0 → 1 → 2 → 3 = 5 + 3 + 1).

### Complexity and comparisons
- Time **O(V³)**, space **O(V²)** - simple, good for small dense graphs.
- **Negative cycle detection:** after the algorithm, if any `dist[i][i] < 0`, there is a negative cycle.
- **Dijkstra** finds shortest paths from **one** source in O((V + E) log V) with a heap, but needs non-negative weights.
- **Bellman–Ford:** one source, handles negative weights, O(V·E).
- Running Dijkstra from every vertex beats Floyd–Warshall on large sparse graphs.

**Key points:**
- All-pairs shortest paths by DP: `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`.
- k is the outer loop; O(V³) time.
- Handles negative edges; a negative `dist[i][i]` reveals a negative cycle.

=== Searching: Linear Search and Binary Search
difficulty: easy
---
### Linear (sequential) search
Compare the key with each element from the start until it is found or the array ends. Works on **any** array, sorted or not, and on linked lists.
```c
int linearSearch(int a[], int n, int key) {
    for (int i = 0; i < n; i++)
        if (a[i] == key) return i;
    return -1;
}
```
| Case | Comparisons | Time |
|---|---|---|
| Best (first element) | 1 | O(1) |
| Average | about n/2 | O(n) |
| Worst (last or absent) | n | O(n) |

**Sentinel trick:** put the key at `a[n]` so the loop needs no `i < n` check - one comparison per element instead of two.

### Binary search
Works only on a **sorted** array with random access. Compare the key with the middle element; discard the half that cannot contain it.
```c
int binarySearch(int a[], int n, int key) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;   /* avoids overflow of low + high */
        if (a[mid] == key) return mid;
        if (a[mid] < key) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}
```

### Trace
Array (sorted): `2 5 8 12 16 23 38 56 72 91`, key = **23**.

| Step | low | high | mid | a[mid] | Action |
|---|---|---|---|---|---|
| 1 | 0 | 9 | 4 | 16 | 16 < 23 → low = 5 |
| 2 | 5 | 9 | 7 | 56 | 56 > 23 → high = 6 |
| 3 | 5 | 6 | 5 | 23 | **found at index 5** |

### Complexity
Each step halves the range, so at most **⌊log₂ n⌋ + 1** comparisons: about 20 for a million elements.
| Case | Time |
|---|---|
| Best | O(1) |
| Average / worst | **O(log n)** |
| Space | O(1) iterative, O(log n) recursive |

### Recursive version
```c
int bs(int a[], int low, int high, int key) {
    if (low > high) return -1;
    int mid = low + (high - low) / 2;
    if (a[mid] == key) return mid;
    return a[mid] < key ? bs(a, mid + 1, high, key) : bs(a, low, mid - 1, key);
}
```

### Linear vs binary
| | Linear | Binary |
|---|---|---|
| Requires sorted data | No | **Yes** |
| Requires random access | No | Yes (not suitable for linked lists) |
| Time | O(n) | O(log n) |

**Key points:**
- Linear search: O(n), works on anything.
- Binary search: sorted array only, O(log n); use `mid = low + (high − low) / 2`.
- Loop while `low <= high`; move `low = mid + 1` or `high = mid − 1`.

=== Simple Sorts: Bubble, Selection and Insertion Sort
difficulty: easy
---
All three are **in-place** O(n²) comparison sorts, fine for small inputs and important for interviews.

### Bubble sort
Repeatedly compare adjacent elements and swap them if they are out of order. After pass `i`, the `i` largest elements are in their final places at the end ("bubbled up").
```c
void bubbleSort(int a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int swapped = 0;
        for (int j = 0; j < n - 1 - i; j++)
            if (a[j] > a[j + 1]) {
                int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
                swapped = 1;
            }
        if (!swapped) break;        /* already sorted: best case O(n) */
    }
}
```
```text
5 1 4 2 8
Pass 1: 1 4 2 5 8    (8 is in place)
Pass 2: 1 2 4 5 8
Pass 3: no swaps -> stop
```

### Selection sort
Find the minimum of the unsorted part and swap it to the front of that part.
```c
void selectionSort(int a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int min = i;
        for (int j = i + 1; j < n; j++)
            if (a[j] < a[min]) min = j;
        int t = a[i]; a[i] = a[min]; a[min] = t;
    }
}
```
Always n(n−1)/2 comparisons, but **at most n − 1 swaps** - useful when writes are expensive. Not stable.

### Insertion sort
Grow a sorted prefix: take the next element and shift larger elements right until its place is found (like sorting cards in your hand).
```c
void insertionSort(int a[], int n) {
    for (int i = 1; i < n; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}
```
```text
12 11 13 5 6
i=1: 11 12 13 5 6
i=2: 11 12 13 5 6
i=3: 5 11 12 13 6
i=4: 5 6 11 12 13
```
**O(n)** on already sorted or nearly sorted data, which is why practical sorts (Timsort, introsort) switch to insertion sort for small pieces.

### Comparison
| | Best | Average | Worst | Space | Stable | Swaps/writes |
|---|---|---|---|---|---|---|
| Bubble (with flag) | O(n) | O(n²) | O(n²) | O(1) | Yes | O(n²) |
| Selection | O(n²) | O(n²) | O(n²) | O(1) | No | O(n) |
| Insertion | O(n) | O(n²) | O(n²) | O(1) | Yes | O(n²) |

A sort is **stable** if equal keys keep their original relative order. A sort is **in-place** if it uses O(1) extra memory.

**Key points:**
- Bubble: adjacent swaps, largest bubbles to the end; early exit makes the best case O(n).
- Selection: pick the minimum each pass; O(n²) always but only n − 1 swaps; unstable.
- Insertion: shift into a sorted prefix; best for nearly sorted data.

=== Merge Sort and Quick Sort
difficulty: medium
---
Both are **divide-and-conquer** sorts: split the problem, solve the parts recursively, combine.

### Merge sort
1. Split the array into two halves.
2. Sort each half recursively.
3. **Merge** the two sorted halves into one sorted array.
```c
void merge(int a[], int l, int m, int r) {
    int tmp[r - l + 1], i = l, j = m + 1, k = 0;
    while (i <= m && j <= r) tmp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];  /* <= keeps it stable */
    while (i <= m) tmp[k++] = a[i++];
    while (j <= r) tmp[k++] = a[j++];
    for (k = 0; k < r - l + 1; k++) a[l + k] = tmp[k];
}

void mergeSort(int a[], int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(a, l, m);
    mergeSort(a, m + 1, r);
    merge(a, l, m, r);
}
```
```text
38 27 43 3 9 82 10
split:  [38 27 43 3]           [9 82 10]
split:  [38 27] [43 3]         [9 82] [10]
merge:  [27 38] [3 43]         [9 82] [10]
merge:  [3 27 38 43]           [9 10 82]
merge:  [3 9 10 27 38 43 82]
```
Recurrence `T(n) = 2T(n/2) + O(n)` ⇒ **O(n log n) in every case**. Needs **O(n) extra space**. **Stable.** Ideal for linked lists and external sorting (data on disk).

### Quick sort
1. Choose a **pivot**.
2. **Partition:** move smaller elements to its left and larger ones to its right; the pivot lands in its final position.
3. Recursively sort the two sides.

Lomuto partition (last element as pivot):
```c
void swap(int *x, int *y) { int t = *x; *x = *y; *y = t; }

int partition(int a[], int low, int high) {
    int pivot = a[high], i = low - 1;
    for (int j = low; j < high; j++)
        if (a[j] < pivot) swap(&a[++i], &a[j]);
    swap(&a[i + 1], &a[high]);
    return i + 1;
}

void quickSort(int a[], int low, int high) {
    if (low < high) {
        int p = partition(a, low, high);
        quickSort(a, low, p - 1);
        quickSort(a, p + 1, high);
    }
}
```
```text
10 80 30 90 40 50 70   pivot = 70
after partition: 10 30 40 50 70 90 80   (70 is in its final place)
```

### Quick sort complexity - a common exam trap
| Case | When | Time |
|---|---|---|
| Best | Pivot splits the array in half every time | O(n log n) |
| **Average** | Random input | **O(n log n)** (about 1.39 n log₂ n comparisons) |
| Worst | Pivot is always the smallest or largest - e.g. already sorted input with the last element as pivot | **O(n²)** |

(Some lecture notes state the average case as O(n²) - that is wrong; only the worst case is quadratic.) Choosing the pivot at random or as the **median of three** makes the worst case very unlikely. Space is O(log n) on average for the recursion. Quick sort is **in-place** but **not stable**.

### Merge vs quick
| | Merge sort | Quick sort |
|---|---|---|
| Worst case | O(n log n) | O(n²) |
| Extra space | O(n) | O(log n) |
| Stable | Yes | No |
| In practice | Predictable; linked lists, external sort | Usually fastest on arrays (cache-friendly, small constants) |
| Work done in | The merge (combine) step | The partition (divide) step |

C's `qsort`, C++'s `std::sort` (introsort) and Java's sort for primitives are quicksort-based; Python's `sorted` and Java's sort for objects use **Timsort**, a merge/insertion hybrid.

**Key points:**
- Merge sort: O(n log n) always, O(n) extra space, stable.
- Quick sort: O(n log n) average, O(n²) worst (bad pivots), in-place, unstable.
- Random or median-of-three pivots avoid the worst case in practice.

=== Heaps and Heap Sort
difficulty: medium
---
A **binary heap** is a **complete binary tree** stored in an array that satisfies the **heap property**:
- **Max-heap:** every parent ≥ its children → the maximum is at the root.
- **Min-heap:** every parent ≤ its children → the minimum is at the root.

With 0-based indexing, node `i` has children `2i + 1`, `2i + 2` and parent `(i − 1) / 2`. Because the tree is complete, there are no gaps and its height is ⌊log₂ n⌋.

```text
Max-heap array: 90 15 10 7 12 2
          90
        /    \
      15      10
     /  \    /
    7   12  2
```

### Operations
| Operation | How | Time |
|---|---|---|
| Find max | `a[0]` | O(1) |
| Insert | Add at the end, **sift up** (swap with parent while larger) | O(log n) |
| Delete max | Move the last element to the root, **sift down** (swap with the larger child) | O(log n) |
| Build heap from n elements | Heapify every internal node from `n/2 − 1` down to 0 | **O(n)** |

### Heap sort
1. **Build a max-heap** from the array - O(n).
2. Repeat n − 1 times: swap the root (maximum) with the last element of the heap, shrink the heap by one, and **heapify** the root - O(log n) each.

```c
#include <stdio.h>

void swap(int *x, int *y) { int t = *x; *x = *y; *y = t; }

void heapify(int a[], int n, int i) {
    int largest = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && a[l] > a[largest]) largest = l;
    if (r < n && a[r] > a[largest]) largest = r;
    if (largest != i) {
        swap(&a[i], &a[largest]);
        heapify(a, n, largest);
    }
}

void heapSort(int a[], int n) {
    for (int i = n / 2 - 1; i >= 0; i--) heapify(a, n, i);   /* build max-heap */
    for (int i = n - 1; i > 0; i--) {
        swap(&a[0], &a[i]);                                  /* max to the end */
        heapify(a, i, 0);                                    /* fix the smaller heap */
    }
}

int main(void) {
    int a[] = {12, 11, 13, 5, 6, 7};
    int n = sizeof a / sizeof a[0];
    heapSort(a, n);
    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
```
```text
5 6 7 11 12 13 
```

### Complexity
- **O(n log n) in the best, average and worst cases.**
- **O(1) extra space** (in-place) - better than merge sort's O(n).
- **Not stable.**
- In practice slower than quick sort because of poor cache locality.

### Uses of heaps
- **Priority queues** (OS schedulers, event simulation).
- Dijkstra's and Prim's algorithms.
- Finding the k largest/smallest elements in O(n log k).
- Median of a data stream (one max-heap + one min-heap).

**Key points:**
- Heap = complete binary tree in an array with the heap property.
- Build heap O(n); insert / delete-max O(log n).
- Heap sort: O(n log n) always, in-place, unstable.

=== Radix Sort and Comparison of Sorting Algorithms
difficulty: medium
---
### Radix sort
A **non-comparison** sort for integers (or fixed-length strings). Sort the numbers **digit by digit**, from the **least significant digit (LSD)** to the most significant, using a **stable** sort (usually counting sort) for each digit.

### Example: 170, 45, 75, 90, 802, 24, 2, 66
| Pass | By digit | Result |
|---|---|---|
| 1 | Units | 170, 90, 802, 2, 24, 45, 75, 66 |
| 2 | Tens | 802, 2, 24, 45, 66, 170, 75, 90 |
| 3 | Hundreds | **2, 24, 45, 66, 75, 90, 170, 802** |

Stability is essential: in pass 2, `802` and `2` both have tens digit 0, and they keep the order from pass 1.

```c
#include <stdio.h>

void countingSortByDigit(int a[], int n, int exp) {
    int out[n], count[10] = {0};
    for (int i = 0; i < n; i++) count[(a[i] / exp) % 10]++;
    for (int d = 1; d < 10; d++) count[d] += count[d - 1];        /* positions */
    for (int i = n - 1; i >= 0; i--)                              /* backwards keeps it stable */
        out[--count[(a[i] / exp) % 10]] = a[i];
    for (int i = 0; i < n; i++) a[i] = out[i];
}

void radixSort(int a[], int n) {
    int max = a[0];
    for (int i = 1; i < n; i++) if (a[i] > max) max = a[i];
    for (int exp = 1; max / exp > 0; exp *= 10)
        countingSortByDigit(a, n, exp);
}

int main(void) {
    int a[] = {170, 45, 75, 90, 802, 24, 2, 66};
    int n = 8;
    radixSort(a, n);
    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
```
```text
2 24 45 66 75 90 170 802 
```

Time **O(d · (n + k))**, where `d` is the number of digits and `k` the base (10). For fixed d this is linear. Space O(n + k). Comparison sorts cannot beat **Ω(n log n)**; radix sort can because it never compares two elements.

Related: **counting sort** (O(n + k), for small integer ranges) and **bucket sort** (uniformly distributed values).

### The big comparison table
| Algorithm | Best | Average | Worst | Extra space | Stable | Method |
|---|---|---|---|---|---|---|
| Bubble | O(n) | O(n²) | O(n²) | O(1) | Yes | Exchange |
| Selection | O(n²) | O(n²) | O(n²) | O(1) | No | Selection |
| Insertion | O(n) | O(n²) | O(n²) | O(1) | Yes | Insertion |
| Merge | O(n log n) | O(n log n) | O(n log n) | O(n) | Yes | Divide and conquer |
| Quick | O(n log n) | O(n log n) | O(n²) | O(log n) | No | Divide and conquer |
| Heap | O(n log n) | O(n log n) | O(n log n) | O(1) | No | Selection (heap) |
| Counting | O(n + k) | O(n + k) | O(n + k) | O(n + k) | Yes | Non-comparison |
| Radix | O(d(n + k)) | O(d(n + k)) | O(d(n + k)) | O(n + k) | Yes | Non-comparison |

### Which sort when?
- Small or nearly sorted input → **insertion sort**.
- Guaranteed O(n log n) and stability → **merge sort**.
- General-purpose in-memory arrays → **quick sort** (randomised).
- O(n log n) worst case with O(1) memory → **heap sort**.
- Integers in a limited range / fixed number of digits → **counting / radix sort**.

**Key points:**
- Radix sort: digit by digit from the LSD with a stable sort; O(d(n + k)).
- Comparison sorts have an Ω(n log n) lower bound; radix/counting avoid comparisons.
- Know best/average/worst, space and stability for every algorithm in the table.

=== Hashing: Hash Tables and Collision Resolution
difficulty: medium
---
**Hashing** maps a key directly to an array index with a **hash function** `h(key)`, giving **O(1) average** search, insert and delete - much faster than O(log n) for a balanced tree.

```text
key ---> h(key) ---> index in the hash table (array of m slots, called buckets)
```

### Collisions
A **collision** happens when two different keys hash to the same index. Since there are far more possible keys than slots, collisions are unavoidable (pigeonhole principle).

*Example:* Java's `String.hashCode()` computes `s[0]·31^(n−1) + ... + s[n−1]`:
```text
"Aa" = 65 × 31 + 97 = 2112
"BB" = 66 × 31 + 66 = 2112      -> same hash code: a collision
```

### Load factor
```text
α = n / m      (number of stored keys / number of slots)
```
Performance depends on α, not on n alone. Tables are **resized (rehashed)** - typically doubled - when α crosses a threshold (Java's `HashMap` uses 0.75).

### Separate chaining (open hashing)
Each slot holds a **linked list** of all keys that hash there.
```text
h(k) = k mod 7, keys 50, 700, 76, 85, 92, 73, 101
0: 700
1: 50 -> 85 -> 92
2:
3: 73 -> 101
4:
5:
6: 76
```
- Average search O(1 + α); worst case O(n) if everything lands in one list.
- α can exceed 1; deletion is easy.

### Open addressing (closed hashing)
All keys live in the table itself; on a collision, **probe** other slots. Needs α < 1.

| Probing | Sequence for attempt i = 0, 1, 2, ... | Issue |
|---|---|---|
| **Linear probing** | (h(k) + i) mod m | **Primary clustering** - long runs of filled slots |
| **Quadratic probing** | (h(k) + c₁i + c₂i²) mod m | Secondary clustering |
| **Double hashing** | (h₁(k) + i · h₂(k)) mod m | Best spread; h₂(k) must never be 0 |

*Linear probing example* - m = 7, h(k) = k mod 7, insert 50, 700, 76, 85, 92, 73, 101:
```text
50 -> 1;  700 -> 0;  76 -> 6;  85 -> 1 taken -> 2;  92 -> 1,2 taken -> 3;
73 -> 3 taken -> 4;  101 -> 3,4 taken -> 5
Table: [700, 50, 85, 92, 73, 101, 76]
```

**Deletion in open addressing** cannot just empty a slot - that would break the probe chain for later keys. Mark it **deleted** (a tombstone) instead.

### Complexity
| | Average | Worst |
|---|---|---|
| Search / insert / delete | **O(1)** (with a good hash and bounded α) | O(n) |

Hash tables do **not** keep keys in order: finding the minimum or iterating in sorted order needs a BST instead.

**Uses:** dictionaries (`HashMap`, Python `dict`), database indexes, caches, symbol tables in compilers, de-duplication, password storage (with cryptographic hashes).

**Key points:**
- Hashing gives O(1) average operations; collisions are unavoidable.
- Separate chaining: list per slot. Open addressing: probe - linear (primary clustering), quadratic, double hashing.
- Load factor α = n/m; rehash when it grows too large; use tombstones for deletion in open addressing.

=== Hash Functions: Division, Multiplication and Universal Hashing
difficulty: hard
---
A good hash function is **fast** to compute and spreads keys **uniformly** over the m slots, so that each slot is equally likely (**simple uniform hashing**).

### 1. Division method
```text
h(k) = k mod m
```
- Very fast.
- Choose **m to be a prime not close to a power of 2**. If m = 2ᵖ, h(k) is just the lowest p bits of k, ignoring the rest - bad for keys with patterned low bits. If m = 10ⁿ, only the last n decimal digits matter.
- *Example:* to store about 2000 keys with an average chain length of about 3, a prime such as **701** works well (m ≈ 2000 / 3, prime, far from 512 and 1024). For a table of about 4096 slots, prefer the prime **4093** over 4096.

### 2. Multiplication method
```text
h(k) = ⌊ m × (k·A mod 1) ⌋       with 0 < A < 1
```
`k·A mod 1` is the **fractional part** of k·A.
- The value of m is **not critical** - powers of 2 are fine, which makes it fast on computers (shifts instead of division).
- Knuth suggests **A = (√5 − 1) / 2 ≈ 0.6180339887** (the golden ratio conjugate).

*Example:* k = 123456, m = 10000, A = 0.6180339887
```text
k × A = 76300.0041151...
fractional part = 0.0041151...
h(k) = ⌊10000 × 0.0041151⌋ = 41
```

### 3. Mid-square and folding (other textbook methods)
- **Mid-square:** square the key and take the middle digits. k = 3205 → 3205² = 10272025 → middle two digits "72".
- **Folding:** split the key into parts and add them. k = 123456789 → 123 + 456 + 789 = 1368 → take mod m.

### 4. Universal hashing
Any fixed hash function has bad inputs: an adversary who knows h can pick n keys that all collide, giving O(n) operations (this has been used for denial-of-service attacks on web servers). **Universal hashing** picks the hash function **at random** from a family when the table is created, so no fixed input is bad for every choice.

A family H is **universal** if for any two distinct keys x ≠ y:
```text
Pr[ h(x) = h(y) ] ≤ 1/m     for h chosen randomly from H
```
Standard family (Carter–Wegman), with p a prime larger than any key:
```text
h_ab(k) = ((a·k + b) mod p) mod m,     a ∈ {1, ..., p−1},  b ∈ {0, ..., p−1}
```
With universal hashing and chaining, the **expected** time of each operation is O(1 + α), no matter what keys are inserted.

### Hashing strings
Treat the string as a number in some base, reducing as you go (Horner's rule):
```c
unsigned long hashString(const char *s, unsigned long m) {
    unsigned long h = 0;
    while (*s) h = (h * 31 + (unsigned char)*s++) % m;
    return h;
}
```

### Properties of a good hash function
1. Deterministic - the same key always gives the same index.
2. Uses **all** of the key, not just part of it.
3. Uniform distribution over the table; similar keys should land far apart.
4. Fast to compute.

**Key points:**
- Division: h(k) = k mod m with m a prime not near a power of 2.
- Multiplication: h(k) = ⌊m (kA mod 1)⌋, A ≈ 0.618; m can be a power of 2.
- Universal hashing chooses h at random so no fixed set of keys is always bad.
