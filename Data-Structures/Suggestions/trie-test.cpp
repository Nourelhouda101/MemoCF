#include <bits/stdc++.h>
#include "trie.h"

using namespace std;

int main() {
    Trie tr;
    tr.insert("apple");
    tr.insert("app");
    tr.insert("appeal");
    tr.insert("mango");

    tr.erase(tr.root, "app", 0);
    tr.prefix("app");

    cout << tr.search("app") << '\n';
    cout << tr.search("mango") << '\n';
}