#include <bits/stdc++.h>
#include "Hash.h"

using namespace std;

int main() {
    HashTable ht;
    string key1 = "Name:", val1 = "Nour";
    string key2 = "age", val2 = "Ahmed", val22 = "20";
    string key3 = "school", val3 = "port-said";
    string key4 = "apart", val4 = "100";
    string key5 = "num", val5 = "999";
    ht.insert(key1, val1);
    ht.insert(key1, val2);
    ht.insert(key2, val22);
    ht.insert(key3, val3);
    ht.insert(key4, val4);
    ht.insert(key5, val5);
    ht.insert("name", "nour");
    ht.insert("city", "port");
    // ht.print();

    cout << ht.get("Name:") << "\n";
    ht.remove("Name:");
    cout << ht.get("Name:") << "\n";

    ht.clear();
    ht.print();


    return 0;
}