import numpy as np
from typing import List, Dict, Any, Tuple

class MSSAOptimizer:
    def __init__(self, num_salps: int, max_iter: int, num_slots: int, alpha: float = 0.5, beta: float = 0.3, gamma: float = 0.2):
        self.num_salps = num_salps
        self.max_iter = max_iter
        self.num_slots = num_slots
        self.alpha = alpha
        self.beta = beta
        self.gamma = gamma

    def calculate_cost(self, schedule: np.ndarray, G, classrooms: List[Dict], faculties: List[Dict]) -> float:
        """
        Calculates the Cost function J = α * U_room + β * O_faculty + γ * C_conflicts
        schedule: A 1D numpy array where each index corresponds to a session, and the value is the time slot.
        """
        # 1. Calculate C_conflicts
        conflicts = 0
        node_ids = list(G.nodes)
        for u, v in G.edges:
            idx_u = node_ids.index(u)
            idx_v = node_ids.index(v)
            if schedule[idx_u] == schedule[idx_v]:
                conflicts += 1
                
        # 2. Calculate U_room (underutilization of rooms)
        # Simplified: variance in number of classes per time slot across total available classrooms
        classes_per_slot = np.bincount(schedule.astype(int), minlength=self.num_slots)
        avg_classes = sum(classes_per_slot) / self.num_slots
        u_room = np.var(classes_per_slot) if self.num_slots > 0 else 0
        # normalize
        u_room_norm = u_room / (avg_classes**2 + 1e-6)

        # 3. Calculate O_faculty (workload imbalance)
        # Assuming faculty load is classes per day. For now, simplify as uniform distribution over slots.
        o_faculty = 0 # Placeholder for advanced metric

        return self.alpha * u_room_norm + self.beta * o_faculty + self.gamma * conflicts

    def optimize(self, initial_schedule: Dict[int, int], G, classrooms: List[Dict], faculties: List[Dict]) -> Dict[int, int]:
        """
        Executes the Modified Salp Swarm Algorithm (MSSA).
        """
        node_ids = list(G.nodes)
        n_sessions = len(node_ids)
        
        # Initialize salp positions (each salp is a candidate schedule)
        # We bounce around the initial valid graph coloring schedule to find a better one
        ub = self.num_slots - 1
        lb = 0
        
        salps = np.zeros((self.num_salps, n_sessions))
        # First salp is the initial valid greedy coloring
        initial_array = np.array([initial_schedule[nid] for nid in node_ids])
        salps[0] = initial_array
        
        for i in range(1, self.num_salps):
            # Mutate initial array slightly for initial population
            salps[i] = np.clip(initial_array + np.random.randint(-2, 3, size=n_sessions), lb, ub)
            
        food_position = np.zeros(n_sessions)
        food_fitness = float('inf')
        
        for iteration in range(self.max_iter):
            c1 = 2 * np.exp(-((4 * iteration / self.max_iter) ** 2))
            
            # Evaluate fitness
            fitnesses = []
            for i in range(self.num_salps):
                salps[i] = np.round(np.clip(salps[i], lb, ub)) # ensure slots are valid integers
                fit = self.calculate_cost(salps[i], G, classrooms, faculties)
                fitnesses.append(fit)
                if fit < food_fitness:
                    food_fitness = fit
                    food_position = salps[i].copy()
                    
            # Update Salp Positions
            for i in range(self.num_salps):
                if i == 0:
                    # Update leader salp
                    for j in range(n_sessions):
                        c2 = np.random.rand()
                        c3 = np.random.rand()
                        if c3 >= 0.5:
                            salps[i, j] = food_position[j] + c1 * ((ub - lb) * c2 + lb)
                        else:
                            salps[i, j] = food_position[j] - c1 * ((ub - lb) * c2 + lb)
                else:
                    # Update follower salp
                    salps[i] = (salps[i] + salps[i-1]) / 2.0
                    
        # Return best valid integer schedule mapping
        best_schedule = np.round(np.clip(food_position, lb, ub)).astype(int)
        
        final_mapping = {node_ids[idx]: int(best_schedule[idx]) for idx in range(n_sessions)}
        return final_mapping
