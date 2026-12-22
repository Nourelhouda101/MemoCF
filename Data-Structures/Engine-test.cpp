#include <bits/stdc++.h>
#include "Engine.h"

using namespace std;

int main() {
    Engine engine;
    DLL dll;

    engine.insert("1","Nour");
    engine.insert("2","elhouda");
    engine.insert("3","hany");
    engine.dll.print();

    engine.insert("2","ahmed");
    engine.dll.print();

    engine.get("2");
    engine.dll.print();

    engine.insert("4", "hi");
    engine.dll.print();    

    engine.getLRU();
    engine.getMRU();

    engine.insert("city", "port-said");
    engine.insert("name", "mohammed");
    engine.print_hashTable();
    //********************************************************************* */



    return 0;
}