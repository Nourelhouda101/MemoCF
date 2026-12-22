#ifndef HASH_H
#define HASH_H

#include <bits/stdc++.h>
#include <cstdlib>
#include "DLL.h"

using namespace std;

struct HashNode {
    DLLNode *data;
    HashNode *next;

    HashNode() {
        next = nullptr;
        data = nullptr;
    }
};

struct HashTable {
    HashNode **bucket;
    int capacity;
    int length;
    
    HashTable(int initial_capacity = 4) {
        length = 0;
        capacity = (initial_capacity < 1) ? 1 : initial_capacity;
        bucket = (HashNode **)malloc(capacity * sizeof(HashNode*));

        for(int i = 0; i < capacity; i++)
        bucket[i] = nullptr;
    }

    int size() const {
        return length;
    }

    int get_capacity() const {
        return capacity;
    }

    bool is_empty() const {
        return (length == 0);
    }

    long long HashFunction(const string &s) {
        long long p = 1, pw = 57, MOD = 1e9 + 7, hashval = 0;
        for(auto c : s) {
            hashval = (hashval + ((unsigned char)c * p)) % MOD;
            p = (p * pw) % MOD;
        }
        return hashval % capacity;
    }

    void resize() {
        long long old_capacity = capacity;
        capacity = (capacity == 0)? 1 : capacity * 2;

        HashNode **new_bucket;
        new_bucket = (HashNode **)malloc(capacity * sizeof(HashNode *));

        for(int i = 0; i < capacity; i++)
        new_bucket[i] = nullptr;

        for(int i = 0; i < old_capacity; i++) {
            HashNode *cur = bucket[i];

            while(cur != nullptr) {
                long long idx = HashFunction(cur->data->data.key);
                HashNode *temp = cur->next;
                cur->next = new_bucket[idx]; //insert at head
                new_bucket[idx] = cur;

                cur = temp;
            }
        }

        free(bucket);
        bucket = new_bucket;
    }

    // key is not found
    void insert(DLLNode *node) {

        long long idx = HashFunction(node->data.key);
        HashNode *head = bucket[idx];

        HashNode *new_node = (HashNode *)malloc(sizeof(HashNode));
        new (new_node) HashNode();

        new_node->data = node;
        new_node->next = head;
        bucket[idx] = new_node;
        length++;
    }

    HashNode* get(const string &key) {
        long long idx = HashFunction(key);
        HashNode *head = bucket[idx];
        HashNode *cur = head;

        while(cur != nullptr && cur->data->data.key != key)
        cur = cur->next;

        return cur;
    }

    void remove(const string &key) {
        long long idx = HashFunction(key);
        HashNode *head = bucket[idx];
        HashNode *cur = head;
        HashNode *prev = nullptr;

        while(cur != nullptr && cur->data->data.key != key)
        prev = cur, cur = cur->next;

        if(cur == nullptr)
        return;

        if(prev == nullptr) { // delete first element
            bucket[idx] = cur->next;
            cur -> ~HashNode();
            free(cur);
        }

        else {
            prev->next = cur->next;
            cur -> ~HashNode();
            free(cur);
        }

        length--;
    }

    bool exist(const string &key) {
        return get(key) != nullptr;
    }

    void print() {
            for(int i = 0; i < capacity; i++) {
            HashNode *cur = bucket[i];
            cout << "Bucket no. " << i << ": \n";

            while(cur != nullptr) {
                cout << "Key=" << cur->data->data.key << " ,Value=" << cur->data->data.value << "\n"; 
                cur = cur->next;
            }
        }
    }

    void clear() {
        for(int i = 0; i < capacity; i++) {
            HashNode *cur = bucket[i];

            HashNode *temp;
            while(cur != nullptr) {
                temp = cur->next;
                cur -> ~HashNode();
                free(cur);
                cur = temp;
            }

            bucket[i] = nullptr;
        }
        length = 0;
    }
};

#endif