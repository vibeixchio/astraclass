import networkx as nx
from typing import List, Dict, Any

def generate_conflict_graph(sessions: List[Dict[str, Any]]) -> nx.Graph:
    """
    Builds a conflict graph where each node is a class session.
    An edge exists if two sessions share the same faculty, student group, or classroom.
    """
    G = nx.Graph()
    
    for session in sessions:
        G.add_node(session['id'], **session)
        
    node_ids = list(G.nodes)
    for i in range(len(node_ids)):
        for j in range(i + 1, len(node_ids)):
            u, v = node_ids[i], node_ids[j]
            s1 = G.nodes[u]
            s2 = G.nodes[v]
            
            # Conflict conditions
            conflict = False
            if s1.get('faculty_id') and s1['faculty_id'] == s2.get('faculty_id'):
                conflict = True
            elif s1.get('student_group_id') and s1['student_group_id'] == s2.get('student_group_id'):
                conflict = True
            
            # Note: classroom_id might not be assigned yet, but if it is, it's a conflict
            if s1.get('classroom_id') and s2.get('classroom_id') and s1['classroom_id'] == s2.get('classroom_id'):
                conflict = True
                
            if conflict:
                G.add_edge(u, v)

    return G

def get_initial_coloring(G: nx.Graph) -> Dict[int, int]:
    """
    Applies graph coloring to assign each session an initial non-conflicting time slot.
    Returns a dictionary mapping session_id to an integer color (representing a time slot).
    """
    # Use degree-based greedy graph coloring heuristic
    coloring = nx.coloring.greedy_color(G, strategy='largest_first')
    return coloring
