#include <bits/stdc++.h>
#include "Hash.h"

using namespace std;

int main() {
    DLL dll;
    dll.insert("1", "nour");
    dll.insert("2", "elhouda");
    dll.insert("3", "hany");
    dll.print();

    dll.clear();
    dll.print();

    return 0;
}