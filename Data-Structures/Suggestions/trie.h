#ifndef TRIE_H
#define TRIE_H

#include<bits/stdc++.h>
#include<cstdlib>

using namespace std;

struct TrieNode {
    TrieNode *next[128];
    bool end_string;

    TrieNode() {
        for(int i = 0; i < 128; i++)
        next[i] = nullptr;

        end_string = 0;
    }
};

struct Trie {
    TrieNode *root;
    Trie() {
        root = (TrieNode*)malloc(sizeof(TrieNode));
        new (root) TrieNode();
    }

    void insert(const string &key) {
        TrieNode *cur = root;

        for(auto c : key) {
            if(cur->next[(unsigned char)c] == nullptr) {
                TrieNode *new_node = (TrieNode*)malloc(sizeof(TrieNode));
                new (new_node) TrieNode();

                cur->next[(unsigned char)c] = new_node;
            }

            cur = cur->next[(unsigned char)c];
        }

        cur->end_string = 1;
    }

    bool search(const string&key) {
        TrieNode *cur = root;

        for(auto c : key) {
            if(cur->next[(unsigned char)c] == nullptr)
            return 0;

            cur = cur->next[(unsigned char)c];
        }
        return cur->end_string;
    }

    bool is_leaf(TrieNode* node) {
        for(int i = 0; i <128; i++) {
            if(node->next[i] != nullptr) {
                return 0;
            }
        }
        return 1;
    }

    void erase(TrieNode *cur, const string &key, int depth) {
        if(cur == nullptr)
        return;

        if(depth == key.size()) {
            cur->end_string = 0;
            return;
        }
    
        if(cur->next[(unsigned char)key[depth]] == nullptr)
        return;
    
        erase(cur->next[(unsigned char)key[depth]], key, depth + 1);
        int idx = (unsigned char)key[depth];

        if(is_leaf(cur->next[idx]) && cur->next[idx]->end_string !=1) {
            TrieNode *temp = cur->next[idx];
            cur->next[idx] = nullptr;

            temp ->~TrieNode();
            free(temp);
        }
    }

    void suggestion(TrieNode *cur, const string&pref) {
        if(cur->end_string)
        cout << pref << "\n";

        for(int i = 0; i < 128; i++) {
            if(cur->next[i])
            suggestion(cur->next[i], pref + (char)i);
        }
    }

    int prefix(const string& key) { // 0 -> no such prefix, -1 -> only the prefix is a word, 1 -> multiple
        TrieNode *cur = root;

        for(auto c : key) {
            if(cur->next[(unsigned char)c] == nullptr) {
                cout << "No such prefix. \n\n";
                return 0;
            }

            cur = cur->next[(unsigned char)c];
        }

        if(is_leaf(cur) && cur->end_string) {
            cout << key << '\n';
            return -1;
        }

        suggestion(cur, key);
        return 1;
    }

    void Clear(TrieNode *cur) {
        if(cur == nullptr)
        return;

        for(int i = 0; i < 128; i++)
        Clear(cur->next[i]);

        cur ->~TrieNode();
        free(cur);
    }

    void clear() {
        Clear(root);
        root = nullptr;
    }
};

#endif