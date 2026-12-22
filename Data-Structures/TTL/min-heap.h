#ifndef MINHEAP_H
#define MINHEAP_H

#include<bits/stdc++.h>
#include<cstdlib>

using namespace std;

struct expire {
    string key;
    long long expireAt;
};

struct TTL {
    expire *heap; // dynamic array
    int size, capacity;

    TTL(int capacity = 4) {
        size = 0;
        this->capacity = (capacity < 1) ? 1 : capacity;
        heap = (expire*)malloc(this->capacity * sizeof(expire));
    }

    int parent(int i) {
        return (i - 1) / 2;
    }

    int left(int i) {
        return 2 * i + 1;
    }

    int right(int i) {
        return 2 * i + 2;
    }

    void MinHeapify(int i) {
        int l = left(i);
        int r = right(i);
        int smallest = i;

        if (l < size && heap[l].expireAt < heap[smallest].expireAt)
            smallest = l;

        if (r < size && heap[r].expireAt < heap[smallest].expireAt)
            smallest = r;

        if (smallest != i)
        {
            swap(heap[i], heap[smallest]);
            MinHeapify(smallest);
        }
    }

    void resize() {
        capacity *= 2;
        expire *new_ar = (expire*)malloc(capacity * sizeof(expire));

        for(int i = 0; i < size; i++) {
            new (&new_ar[i]) expire();
            new_ar[i] = heap[i];
            heap[i].~expire();
        }
                
        free(heap);

        heap = new_ar;
    }

    void insert(const string& key, long long exp) {
        if(size == capacity)
        resize();
        
        long long start = time(0);

        int i = size;
        new (&heap[i]) expire();

        heap[i].key = key;
        heap[i].expireAt = start + exp;
        size++;

        while(i != 0 && heap[(i - 1) / 2].expireAt > heap[i].expireAt) {
            swap(heap[(i - 1) / 2], heap[i]);
            i = (i - 1) / 2;
        }
    }

    expire extract_min() {
        if(size == 0)
        return {"", -1};

        expire root = heap[0];

        if(size == 1) {
            size--;
            heap[0].~expire();
            return root;
        }

        size--;
        heap[0] = heap[size];
        heap[size].~expire();
        MinHeapify(0);

        return root;
    }

    void clear() {
        for(int i = 0; i < size; i++)
        heap[i].~expire();

        free(heap);
        heap = nullptr;
        size = 0;
        capacity = 0;
    }
};

#endif