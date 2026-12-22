# MemoCF

A Codeforces problem tracker (React + Express), plus **Mini Redis**: an in-memory key–value engine written in C++ with hand-built data structures.

> **Status: in progress.** The engine runs from the terminal and is not connected to the web app yet.

## Data structures

| Structure | File | Role in the engine |
|---|---|---|
| Hash table (separate chaining, polynomial hashing) | `Data-Structures/LRU/Hash.h` | Maps a key to its node in the list |
| Doubly linked list (with sentinel head and tail) | `Data-Structures/LRU/DLL.h` | Stores entries in recency order |
| Trie (128-way, ASCII) | `Data-Structures/Suggestions/trie.h` | Prefix autocomplete |
| Binary min-heap (dynamic array) | `Data-Structures/TTL/min-heap.h` | Keeps expiry times ordered |

`Data-Structures/Engine.h` combines the four.

### LRU cache: hash table + doubly linked list

The hash table stores a pointer to each list node, so a key is found without walking the list. `GET` and `SET` move the node to the front. When the engine is full, the node at the back (least recently used) is evicted. Capacity is currently 3 keys (`max_length`), which makes eviction easy to try.

### Autocomplete: trie

Every key is inserted into the trie. `PREFIX ap` walks down the prefix, then runs a DFS to print all matching keys in ASCII order. Removing a key also prunes unused branches.

### Expiry: TTL

`EXPIRE` records an expiry time on the entry and pushes it into the min-heap. Expiry is **lazy**: a key is removed when it is next accessed. The heap is not yet used to remove expired keys proactively.

### Complexity

`L` = key length, `n` = number of stored keys.

| Operation | Time |
|---|---|
| Find a key in the hash table | O(L) average |
| Move to front / evict from the list | O(1) pointer updates |
| Trie insert / erase | O(L) (erase checks up to 128 children per level) |
| Prefix search | O(prefix length + size of the matching subtree) |
| Heap insert / extract-min | O(log n) |

## Run the engine

Requires `g++` (the code uses `bits/stdc++.h`).

```sh
cd Data-Structures
g++ -std=c++17 main.cpp -o main
./main
```

| Command | Description |
|---|---|
| `INSERT key val` / `SET key val` | Add or update a key |
| `GET key` | Read a value |
| `EXIST key` | Check whether a key exists (1 or 0) |
| `DELETE key` | Remove a key |
| `PREFIX pref` | List keys starting with a prefix |
| `EXPIRE key seconds` / `TTL key` | Set or check expiry |
| `LRU` / `MRU` | Show the least / most recently used entry |
| `HASHTABLE` | Print the buckets |
| `STATS` | Hits, misses, hit ratio, evictions |
| `HELP` / `EXIT` | Menu / quit |

Keys and values cannot contain spaces.

## Web app

Enter a Codeforces handle to browse your attempted problems, keep notes and mark revisions. An API key and secret can be added to include group sheets.

```sh
# Terminal 1
cd Back-End && npm install && npm start     # http://localhost:4000

# Terminal 2
cd Front-End && npm install && npm run dev
```
