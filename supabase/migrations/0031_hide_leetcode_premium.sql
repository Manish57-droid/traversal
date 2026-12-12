-- ============================================================
-- 0031_hide_leetcode_premium - 2026-12-11
-- Files known LeetCode Premium ("subscribe to unlock") problems into
-- the teacher_only "LeetCode Premium" folder created in 0030, which
-- hides them from the student DSA bank (/api/progress, /api/questions).
--
-- Matched on the problem slug in the question URL
-- (leetcode.com/problems/<slug>/...). The list is the well-known
-- premium set; anything it misses can still be hidden by moving the
-- question into the "LeetCode Premium" folder from the teacher bank.
-- Safe to re-run.
-- ============================================================

insert into dsa_topics (name, teacher_only) values ('LeetCode Premium', true)
on conflict (name) do update set teacher_only = true;

with premium(slug) as (
  select unnest(array[
    'read-n-characters-given-read4', 'read-n-characters-given-read4-ii-call-multiple-times',
    'longest-substring-with-at-most-two-distinct-characters', 'one-edit-distance', 'missing-ranges',
    'two-sum-iii-data-structure-design', 'binary-tree-upside-down', 'reverse-words-in-a-string-ii',
    'shortest-word-distance', 'shortest-word-distance-ii', 'shortest-word-distance-iii',
    'strobogrammatic-number', 'strobogrammatic-number-ii', 'strobogrammatic-number-iii',
    'group-shifted-strings', 'count-univalue-subtrees', 'flatten-2d-vector', 'meeting-rooms',
    'meeting-rooms-ii', 'factor-combinations', 'verify-preorder-sequence-in-binary-search-tree',
    'paint-house', 'paint-house-ii', 'paint-fence', '3sum-smaller', 'graph-valid-tree',
    'palindrome-permutation', 'palindrome-permutation-ii', 'alien-dictionary',
    'closest-binary-search-tree-value', 'closest-binary-search-tree-value-ii',
    'encode-and-decode-strings', 'find-the-celebrity', 'wiggle-sort', 'zigzag-iterator',
    'inorder-successor-in-bst', 'inorder-successor-in-bst-ii', 'walls-and-gates',
    'unique-word-abbreviation', 'word-pattern-ii', 'flip-game', 'flip-game-ii', 'best-meeting-point',
    'binary-tree-longest-consecutive-sequence', 'binary-tree-longest-consecutive-sequence-ii',
    'smallest-rectangle-enclosing-black-pixels', 'range-sum-query-2d-mutable', 'number-of-islands-ii',
    'sparse-matrix-multiplication', 'binary-tree-vertical-order-traversal',
    'shortest-distance-from-all-buildings', 'generalized-abbreviation',
    'number-of-connected-components-in-an-undirected-graph', 'maximum-size-subarray-sum-equals-k',
    'largest-bst-subtree', 'nested-list-weight-sum', 'nested-list-weight-sum-ii',
    'longest-substring-with-at-most-k-distinct-characters', 'moving-average-from-data-stream',
    'design-tic-tac-toe', 'android-unlock-patterns', 'design-snake-game', 'line-reflection',
    'logger-rate-limiter', 'design-hit-counter', 'bomb-enemy', 'sort-transformed-array',
    'rearrange-string-k-distance-apart', 'find-leaves-of-binary-tree', 'plus-one-linked-list',
    'range-addition', 'design-phone-directory', 'minimum-unique-word-abbreviation',
    'valid-word-abbreviation', 'valid-word-square', 'word-squares', 'sentence-screen-fitting',
    'convert-binary-search-tree-to-sorted-doubly-linked-list', 'construct-binary-tree-from-string',
    'serialize-and-deserialize-n-ary-tree', 'encode-n-ary-tree-to-binary-tree', 'ternary-expression-parser',
    'find-permutation', 'max-consecutive-ones-ii', 'the-maze', 'the-maze-ii', 'the-maze-iii',
    'lonely-pixel-i', 'lonely-pixel-ii', 'boundary-of-binary-tree', 'output-contest-matches',
    'split-array-with-equal-sum', 'longest-line-of-consecutive-one-in-matrix', 'kill-process',
    'maximum-vacation-days', 'design-in-memory-file-system', 'design-excel-sum-formula',
    'design-log-storage-system', 'design-compressed-string-iterator', 'add-bold-tag-in-string',
    'design-search-autocomplete-system', 'maximum-average-subarray-ii', 'next-closest-time',
    'k-empty-slots', 'number-of-distinct-islands', 'number-of-distinct-islands-ii', 'max-stack',
    'minimum-window-subsequence', 'sentence-similarity', 'sentence-similarity-ii', 'candy-crush',
    'closest-leaf-in-a-binary-tree', 'bold-words-in-string', 'employee-free-time',
    'find-anagram-mappings', 'minimize-max-distance-to-gas-station', 'split-bst', 'robot-room-cleaner',
    'insert-into-a-sorted-circular-linked-list', 'shortest-way-to-form-string',
    'missing-element-in-sorted-array', 'campus-bikes', 'campus-bikes-ii', 'index-pairs-of-a-string',
    'brace-expansion', 'confusing-number', 'confusing-number-ii', 'fixed-point', 'high-five',
    'two-sum-less-than-k', 'find-k-length-substrings-with-no-repeated-characters',
    'the-earliest-moment-when-everyone-become-friends', 'path-with-maximum-minimum-value',
    'connecting-cities-with-minimum-cost', 'parallel-courses', 'longest-repeating-substring',
    'optimize-water-distribution-in-a-village', 'minimum-cost-to-connect-sticks', 'single-row-keyboard',
    'design-file-system', 'string-transforms-into-another-string', 'largest-unique-number',
    'armstrong-number', 'maximum-number-of-ones', 'meeting-scheduler', 'toss-strange-coins',
    'remove-interval', 'delete-tree-nodes', 'tree-diameter', 'design-a-leaderboard',
    'smallest-common-region', 'synonymous-sentences', 'remove-vowels-from-a-string',
    'minimum-knight-moves', 'web-crawler', 'web-crawler-multithreaded', 'design-bounded-blocking-queue',
    'leftmost-column-with-at-least-a-one', 'first-unique-number', 'diameter-of-n-ary-tree',
    'lowest-common-ancestor-of-a-binary-tree-ii', 'lowest-common-ancestor-of-a-binary-tree-iii',
    'lowest-common-ancestor-of-a-binary-tree-iv', 'clone-n-ary-tree', 'find-root-of-n-ary-tree',
    'move-sub-tree-of-n-ary-tree', 'dot-product-of-two-sparse-vectors', 'buildings-with-an-ocean-view',
    'valid-palindrome-iii', 'find-the-index-of-the-large-integer', 'shortest-path-in-a-hidden-grid',
    'design-most-recently-used-queue', 'binary-search-tree-iterator-ii', 'count-substrings-with-only-one-distinct-letter',
    'before-and-after-puzzle', 'shortest-distance-to-target-color', 'intersection-of-three-sorted-arrays',
    'two-sum-bsts', 'stepping-numbers', 'valid-palindrome-iii', 'print-immutable-linked-list-in-reverse',
    'number-of-ships-in-a-rectangle', 'design-hit-counter', 'all-paths-from-source-lead-to-destination',
    'maximum-distance-in-arrays', 'minimum-factorization',
    'number-of-corner-rectangles',
    'sum-of-digits-in-the-minimum-number', 'divide-array-into-increasing-sequences',
    'longest-word-with-all-prefixes', 'count-pairs-in-two-arrays', 'maximum-subarray-sum-after-one-operation',
    'nested-list-weight-sum-ii', 'guess-the-majority-in-a-hidden-array'
  ]) as slug
),
folder as (
  select id, name from dsa_topics where name = 'LeetCode Premium'
)
update questions q
set topic_id = folder.id, topic = folder.name
from folder
where lower(substring(q.url from 'leetcode\.com/problems/([^/?#]+)')) in (select slug from premium)
  and q.topic_id is distinct from folder.id;
