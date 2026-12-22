#ifndef link_hash_DLL_H
#define link_hash_DLL_H

#include <bits/stdc++.h>
#include <cstdlib>
#include "./LRU/Hash.h"
#include "./LRU/DLL.h"
#include "./Suggestions/trie.h"
#include "./TTL/min-heap.h"

using namespace std;

struct Engine {
    HashTable ht;
    DLL dll;
    Trie tr;
    TTL ttl;

    long long hits = 0;
    long long misses = 0;
    long long evictions = 0;
    long long expired_keys = 0;

    long long max_length = 3;

    HashNode* search(const string& key) {
        HashNode *node = ht.get(key);
        if(node == nullptr)
        return nullptr;

        if(node->data->data.expireAt != -1 && time(0) >= node->data->data.expireAt) {
            dll.remove(node->data);
            tr.erase(tr.root, node->data->data.key, 0);
            ht.remove(node->data->data.key);
            
            expired_keys++;

            return nullptr;
        }

        return node; // HashNode
    }

    DLLNode* update(DLLNode* address_of_DLLNode, const string& value) { // returns key:val
        address_of_DLLNode->data.expireAt = -1;
        return dll.update(address_of_DLLNode, value);
    }

    DLLNode* move_MRU(DLLNode* address_of_DLLNode, const string& value) {
        return dll.update(address_of_DLLNode, value);
    }

    void eviction() {
        DLLNode* lru = dll.tail->prev;
        string key = lru->data.key;

        ht.remove(key);
        dll.remove(lru);
        tr.erase(tr.root, key, 0);

        evictions++;
    }

    DLLNode* insert(const string& key, const string& value) { //user-friendly
        HashNode* address_of_DLLNode = search(key);

        if(address_of_DLLNode != nullptr) // already exists
        return update(address_of_DLLNode->data, value);

        if(max_length <= ht.length)
        eviction();

        DLLNode *node = dll.insert(key, value);
        ht.insert(node);
        tr.insert(key);

        return node;
    }

    HashNode *get(const string& key) {
        HashNode* node = search(key);

        if(node != nullptr) {
            move_MRU(node->data, node->data->data.value);
            hits++;
        }

        else
        misses++;

        return node;
    }

    void remove(const string& key) {
        HashNode *node = search(key);

        if(node == nullptr)
        return;

        DLLNode *del = node->data;

        ht.remove(key);
        dll.remove(del);
        tr.erase(tr.root, key, 0);
    }

    DLLNode* getLRU () {
        return dll.tail->prev;
    }

    DLLNode* getMRU() {
        return dll.head->next;
    }

    bool exist(const string&key) {
        return search(key) != nullptr;
    }

    void print_hashTable() {
        ht.print();
    }

    void get_suggestions(const string& pref) {
        tr.prefix(pref);
    }

    void addExpire(const string&key, long long expire) {
        HashNode *node = search(key);

        if(node != nullptr) {
            ttl.insert(key, expire);
            node->data->data.expireAt = time(0) + expire;
        }
    }

    long long Expiration(const string&key) {
        HashNode *node = search(key);

        if(node == nullptr) // key not found
        return -2;

        if(node->data->data.expireAt == -1) // key doesn't have expiration time
        return -1;

        return node->data->data.expireAt - time(0);
    }

    double hitRatio() {
        if(hits + misses == 0)
        return 0.0;

        return (double)hits / (hits + misses) * 100.0;
    }
};

#endif
