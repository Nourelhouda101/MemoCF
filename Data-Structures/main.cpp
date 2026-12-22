#include <bits/stdc++.h>
#include "Engine.h"

using namespace std;

int main() {
    Engine eng; 
    string command;
    cout << "Type 'HELP' to view menu. \n\n";

    while(cin >> command && command != "EXIT") {
        if(command == "HELP") {
            cout << "1. INSERT key val\n";
            cout << "2. GET key\n";
            cout << "3. EXIST key\n";
            cout << "4. SET key val\n";
            cout << "5. DELETE key\n";
            cout << "6. HASHTABLE\n";
            cout << "7. LRU\n";
            cout << "8. MRU\n";
            cout << "9. PREFIX pref\n";
            cout << "10. EXPIRE key seconds\n";
            cout << "11. TTL key\n";
            cout << "12. STATS\n";
            cout << "13. EXIT\n\n";
        }

        else if(command == "INSERT") {
            string key, val;
            cin >> key >> val;

            eng.insert(key, val);
            cout << "OK \n\n";
        }

        else if(command == "GET") {
            string key;
            cin >> key;

            HashNode* node = eng.get(key);
            if(node == nullptr)
            cout << "Key not found.\n\n";

            else
            cout << node->data->data.key << " " << node->data->data.value << "\n\n";
        }

        else if(command == "LRU") {
            DLLNode* node = eng.getLRU();

            if(node == eng.dll.head || node == eng.dll.tail)
            cout << "Cache is empty \n\n";

            else
            cout << node->data.key << " " << node->data.value << "\n\n";
        }

        else if(command == "MRU") {
            DLLNode* node = eng.getMRU();
                        
            if(node == eng.dll.head || node == eng.dll.tail)
            cout << "Cache is empty \n\n";

            cout << node->data.key << " " << node->data.value << "\n\n";
        }

        else if(command == "EXIST") {
            string key;
            cin >> key;

            cout << eng.exist(key) << "\n\n";
        }

        else if(command == "HASHTABLE") {
            eng.print_hashTable();
            cout << "\n";
        }

        else if(command == "SET") {
            string key, value;
            cin >> key >> value;

            eng.insert(key, value);
            cout << "OK\n\n";
        }

        else if(command == "DELETE") {
            string key;
            cin >> key;

            eng.remove(key);
            cout << "OK\n\n";
        }

        else if(command == "PREFIX") {
            string pref;
            cin >> pref;

            eng.get_suggestions(pref);
            cout << "\n";
        }

        else if(command == "EXPIRE") {
            string key;
            long long exp;

            cin >> key >> exp;

            eng.addExpire(key, exp);
            cout << "OK\n\n";
        }

        else if(command == "TTL") {
            string key;
            cin >> key;

            long long ans = eng.Expiration(key);
            if(ans == -1)
            cout << "Key WITHOUT expiration time.\n\n";

            else if(ans == -2)
            cout << "Key is EXPIRED/ does NOT exist.\n\n";

            else
            cout << ans << "\n\n";
        }

        else if(command == "STATS") {
            cout << "Evictions: " << eng.evictions << "\n";
            cout << "Hits: " << eng.hits << "\n";
            cout << "Misses: " << eng.misses << "\n";
            cout << "Hit-Ratio: " << eng.hitRatio() << "\n\n";
        }

        else if(command == "EXIT") {
            return 0;
        }

        else {
            cout << "Not a command.\n\n";
        }
    }
}