import json
import random
import math
import os

# Paths to data files
CHARACTERS_FILE = r'c:\Users\parking\Desktop\VibeFinder\src\data\characters.json'
ARCHETYPES_FILE = r'c:\Users\parking\Desktop\VibeFinder\src\data\archetypes.json'

def load_json(path):
    with open(path, 'r', encoding='utf-8') as f:
        return json.load(f)

def calculate_distance(v1, v2):
    return math.sqrt(
        (v1['warmth'] - v2['warmth'])**2 +
        (v1['futurism'] - v2['futurism'])**2 +
        (v1['chaos'] - v2['chaos'])**2
    )

def add_vectors(v1, v2):
    return {
        'warmth': v1['warmth'] + v2['warmth'],
        'futurism': v1['futurism'] + v2['futurism'],
        'chaos': v1['chaos'] + v2['chaos']
    }

def simulate_one_game(characters, archetypes):
    deck = list(characters)
    random.shuffle(deck)
    
    user_vector = {'warmth': 0, 'futurism': 0, 'chaos': 0}
    right_swipes = 0
    
    for card in deck:
        # 50/50 chance to swipe right
        if random.random() < 0.5:
            user_vector = add_vectors(user_vector, card['scores'])
            right_swipes += 1
            
    if right_swipes == 0:
        avg_vector = {'warmth': 0, 'futurism': 0, 'chaos': 0}
    else:
        # Raw Average
        raw_avg = {
            'warmth': user_vector['warmth'] / right_swipes,
            'futurism': user_vector['futurism'] / right_swipes,
            'chaos': user_vector['chaos'] / right_swipes
        }
        
        # Normalize
        DECK_BIAS = {'warmth': 2.43, 'futurism': -0.53, 'chaos': -1.02}
        
        avg_vector = {
            'warmth': raw_avg['warmth'] - DECK_BIAS['warmth'],
            'futurism': raw_avg['futurism'] - DECK_BIAS['futurism'],
            'chaos': raw_avg['chaos'] - DECK_BIAS['chaos']
        }
        
    # Find closest archetype
    best_match = None
    min_dist = float('inf')
    
    for arch in archetypes:
        # Use target_vector or scores if target_vector is missing (though archetypes.json uses target_vector)
        target = arch.get('target_vector', arch.get('scores')) 
        dist = calculate_distance(avg_vector, target)
        if dist < min_dist:
            min_dist = dist
            best_match = arch['title']
            
    return best_match

def main():
    try:
        characters = load_json(CHARACTERS_FILE)
        archetypes = load_json(ARCHETYPES_FILE)
    except FileNotFoundError as e:
        print(f"Error loading files: {e}")
        return

    print(f"Loaded {len(characters)} characters and {len(archetypes)} archetypes.")
    
    SIMULATIONS = 10000
    results = {}
    
    print(f"Running {SIMULATIONS} simulations...")
    
    # Calculate Deck Average
    total_score = {'warmth': 0, 'futurism': 0, 'chaos': 0}
    count = 0
    for char in characters:
        scores = char.get('scores', {})
        total_score['warmth'] += scores.get('warmth', 0)
        total_score['futurism'] += scores.get('futurism', 0)
        total_score['chaos'] += scores.get('chaos', 0)
        count += 1
        
    if count > 0:
        deck_avg = {
            'warmth': total_score['warmth'] / count,
            'futurism': total_score['futurism'] / count,
            'chaos': total_score['chaos'] / count
        }
        print(f"Deck Average Score (Bias): Warmth {deck_avg['warmth']:.2f}, Futurism {deck_avg['futurism']:.2f}, Chaos {deck_avg['chaos']:.2f}")
    
    for _ in range(SIMULATIONS):
        result = simulate_one_game(characters, archetypes)
        results[result] = results.get(result, 0) + 1
        
    with open('simulation_results.txt', 'w') as f:
        f.write("--- Archetype Distribution ---\n")
        # Sort by count desc
        sorted_results = sorted(results.items(), key=lambda x: x[1], reverse=True)
        
        for title, count in sorted_results:
            percentage = (count / SIMULATIONS) * 100
            line = f"{title}: {percentage:.2f}%\n"
            print(line.strip())
            f.write(line)

if __name__ == "__main__":
    main()
