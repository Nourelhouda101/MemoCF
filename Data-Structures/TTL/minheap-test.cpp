#include <bits/stdc++.h>
#include "min-heap.h"

using namespace std;

int main() {
    TTL ttl;
    ttl.insert("1", 30);
    ttl.insert("2", 30);
    ttl.insert("3", 30);
    ttl.insert("4", 30);

    cout << ttl.extract_min().expireAt;
    cout << ttl.extract_min().expireAt;
    cout << ttl.extract_min().expireAt;
    cout << ttl.extract_min().expireAt;
    cout << ttl.extract_min().expireAt;

}