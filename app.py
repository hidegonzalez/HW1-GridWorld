from flask import Flask, render_template, request, jsonify
import random

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/evaluate', methods=['POST'])
def evaluate():
    data = request.json
    n = data.get('n')
    start = tuple(data.get('start'))
    end = tuple(data.get('end'))
    obstacles = set(tuple(obs) for obs in data.get('obstacles'))
    
    actions = [(-1, 0), (1, 0), (0, -1), (0, 1)] # Up, Down, Left, Right
    action_symbols = { (-1, 0): '↑', (1, 0): '↓', (0, -1): '←', (0, 1): '→' }
    
    policy = {}
    policy_symbols = {}
    
    for r in range(n):
        for c in range(n):
            state = (r, c)
            if state == end or state in obstacles:
                continue
            action = random.choice(actions)
            policy[state] = action
            policy_symbols[f"{r},{c}"] = action_symbols[action]
            
    # Policy Evaluation
    V = { (r, c): 0.0 for r in range(n) for c in range(n) }
    gamma = 0.9
    theta = 1e-5
    
    iteration = 0
    max_iterations = 1000
    
    while iteration < max_iterations:
        delta = 0
        for r in range(n):
            for c in range(n):
                state = (r, c)
                if state == end or state in obstacles:
                    continue
                v = V[state]
                
                dr, dc = policy[state]
                nr, nc = r + dr, c + dc
                
                if 0 <= nr < n and 0 <= nc < n and (nr, nc) not in obstacles:
                    next_state = (nr, nc)
                else:
                    next_state = state
                    
                reward = -1
                
                V[state] = reward + gamma * V[next_state]
                delta = max(delta, abs(v - V[state]))
                
        if delta < theta:
            break
        iteration += 1
        
    v_dict = {f"{r},{c}": round(V[(r, c)], 2) for r in range(n) for c in range(n)}
    
    return jsonify({
        'policy': policy_symbols,
        'values': v_dict
    })

@app.route('/value_iteration', methods=['POST'])
def value_iteration():
    data = request.json
    n = data.get('n')
    start = tuple(data.get('start'))
    end = tuple(data.get('end'))
    obstacles = set(tuple(obs) for obs in data.get('obstacles'))
    
    actions = [(-1, 0), (1, 0), (0, -1), (0, 1)] # Up, Down, Left, Right
    action_symbols = { (-1, 0): '↑', (1, 0): '↓', (0, -1): '←', (0, 1): '→' }
    
    V = { (r, c): 0.0 for r in range(n) for c in range(n) }
    gamma = 0.9
    theta = 1e-5
    
    iteration = 0
    max_iterations = 1000
    
    while iteration < max_iterations:
        delta = 0
        for r in range(n):
            for c in range(n):
                state = (r, c)
                if state == end or state in obstacles:
                    continue
                v = V[state]
                
                max_v = float('-inf')
                for dr, dc in actions:
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < n and 0 <= nc < n and (nr, nc) not in obstacles:
                        next_state = (nr, nc)
                    else:
                        next_state = state
                        
                    q = -1 + gamma * V[next_state]
                    if q > max_v:
                        max_v = q
                
                V[state] = max_v
                delta = max(delta, abs(v - max_v))
                
        if delta < theta:
            break
        iteration += 1
            
    # Extract optimal policy
    policy_symbols = {}
    policy_actions = {}
    for r in range(n):
        for c in range(n):
            state = (r, c)
            if state == end or state in obstacles:
                continue
            
            best_action = None
            max_v = float('-inf')
            
            for action in actions:
                dr, dc = action
                nr, nc = r + dr, c + dc
                if 0 <= nr < n and 0 <= nc < n and (nr, nc) not in obstacles:
                    next_state = (nr, nc)
                else:
                    next_state = state
                
                q = -1 + gamma * V[next_state]
                if q > max_v:
                    max_v = q
                    best_action = action
            
            policy_symbols[f"{r},{c}"] = action_symbols[best_action]
            policy_actions[state] = best_action
            
    v_dict = {f"{r},{c}": round(V[(r, c)], 2) for r in range(n) for c in range(n)}
    
    path = []
    current = start
    visited = set()
    while current != end and current in policy_actions:
        path.append(f"{current[0]},{current[1]}")
        visited.add(current)
        dr, dc = policy_actions[current]
        nr, nc = current[0] + dr, current[1] + dc
        next_state = (nr, nc)
        if 0 <= nr < n and 0 <= nc < n and next_state not in obstacles:
            current = next_state
        else:
            current = current
        if current in visited:
            break
            
    return jsonify({
        'policy': policy_symbols,
        'values': v_dict,
        'path': path
    })

if __name__ == '__main__':
    app.run(debug=True)
