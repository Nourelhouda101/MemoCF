#ifndef DLL_H
#define DLL_H

#include <bits/stdc++.h>
#include <cstdlib>

using namespace std;

struct key_val {
    string key;
    string value;
    long long expireAt;
};

struct DLLNode {
    DLLNode *prev;
    DLLNode *next;

    key_val data;

    DLLNode() {
        prev = next = nullptr;
        data.expireAt = -1;
    }
};

struct DLL {
    DLLNode *head;
    DLLNode *tail;
    long long size;

    DLL() {
        head = (DLLNode*)malloc(sizeof(DLLNode));
        new (head) DLLNode();

        tail = (DLLNode*)malloc(sizeof(DLLNode));
        new (tail) DLLNode();

        head->next = tail;
        head->prev = nullptr;

        tail->next = nullptr;
        tail->prev = head;

        size = 0;
    }

    // key doesn't exist
    DLLNode* insert(const string &key, const string &value) {
        DLLNode *new_node = (DLLNode *)malloc(sizeof(DLLNode));
        new (new_node) DLLNode();

        new_node->data.key = key;
        new_node->data.value = value;

        DLLNode *temp = head->next;

        head->next = new_node;
        new_node->prev = head;

        new_node->next = temp;
        temp->prev = new_node;

        size++;

        return new_node;
    }

    // key already existing
    DLLNode* update(DLLNode *node, const string &value) {
        node->data.value = value;

        if(head->next == node)
        return node;

        node->prev->next = node->next;
        node->next->prev = node->prev;

        node->prev = head;
        node->next = head->next;
        
        head->next->prev = node;
        head->next = node;

        return node;
    }

    void remove(DLLNode *node) {
        node->next->prev = node->prev;
        node->prev->next = node->next;

        size--;
        node ->~DLLNode();
        free(node);
    }

    void print() {
        DLLNode* cur = head->next;
        while(cur != tail) {
            cout << cur->data.key << " " << cur->data.value << '\n';
            cur = cur->next;
        }
    }

    void Clear(DLLNode *cur) {
        if(cur == tail)
        return;

        Clear(cur->next);
        cur->~DLLNode();
        free(cur);
    }

    void clear() {
        Clear(head->next);

        head->next = tail;
        tail->prev = head;
        size = 0;
    }
};

#endif