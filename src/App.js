import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DndContext, closestCenter, TouchSensor, MouseSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, rectSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Sparkles, Heart, Feather } from 'lucide-react';

// --- ASSETS (Replace these with real movie stills if you want!) ---
const ASSETS = {
  // Feather
  q1: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTywxYx0USKs5ptE-gb3bednJK7U6KqYw2lrA&s",
  // Antique Map
  q2: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvdD2Ahd8XUDx4dfelHj7p_zGI3K5p8E8ooQ&s",
  // Steam Train
  q3: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTxDzGrXR7kx0m_NUwGtSQcwRX-4W1UYNn7Hw&s",
  // Fireplace / Common Room vibe
  q4: "https://i.etsystatic.com/13286765/r/il/ecb097/5434433434/il_fullxfull.5434433434_tc5h.jpg",
  // The Puzzle Image (Hogwarts vibe)
  puzzle: "https://static0.srcdn.com/wordpress/wp-content/uploads/2016/10/Daniel-Radcliffe-as-Harry-Potter.jpg"
};

// --- STYLES ---
const styles = {
  background: {
    backgroundColor: '#1a1005',
    backgroundImage: 'radial-gradient(circle, #2b1d0e 0%, #0d0803 100%)',
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: '"Crimson Text", serif',
    overflow: 'hidden'
  },
  bookContainer: {
    display: 'flex',
    width: '900px',
    height: '600px',
    background: '#fdfbf7',
    borderRadius: '10px',
    boxShadow: '0 20px 50px rgba(0,0,0,0.8), inset 0 0 100px rgba(139, 69, 19, 0.1)',
    position: 'relative',
    overflow: 'hidden'
  },
  leftPage: {
    flex: 1,
    padding: '40px',
    borderRight: '2px solid rgba(0,0,0,0.1)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: '#f4e4bc', // Slightly darker "aged" look
    position: 'relative'
  },
  rightPage: {
    flex: 1,
    padding: '50px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    background: '#fdfbf7' // Lighter page
  },
  imageHint: {
    width: '100%',
    height: '80%',
    objectFit: 'cover',
    borderRadius: '4px',
    boxShadow: '5px 5px 15px rgba(0,0,0,0.3)',
    border: '10px solid white',
    transform: 'rotate(-3deg)'
  },
  chapterTitle: {
    fontFamily: '"Cinzel", serif',
    letterSpacing: '3px',
    color: '#8b4513',
    marginBottom: '20px',
    borderBottom: '2px double #8b4513'
  },
  questionText: {
    fontSize: '1.4rem',
    textAlign: 'center',
    lineHeight: '1.6',
    color: '#2c1e16',
    marginBottom: '30px'
  },
  input: {
    border: 'none',
    borderBottom: '2px solid #8b4513',
    width: '80%',
    padding: '10px',
    textAlign: 'center',
    fontSize: '1.2rem',
    background: 'transparent',
    outline: 'none',
    fontFamily: 'inherit'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '4px',
    width: '300px',
    marginTop: '20px'
  }
};

// --- PUZZLE COMPONENT ---
const SortableTile = ({ id, tilePos }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    width: '100%',
    aspectRatio: '1',
    backgroundImage: `url(${ASSETS.puzzle})`,
    backgroundSize: '300% 300%',
    backgroundPosition: `${(tilePos % 3) * 50}% ${Math.floor(tilePos / 3) * 50}%`,
    cursor: 'grab',
    boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
  };
  return <div ref={setNodeRef} style={style} {...attributes} {...listeners} />;
};

// --- MAIN APP ---
export default function StorybookProposal() {
  const [stage, setStage] = useState(0);
  const [answer, setAnswer] = useState('');
  const [items, setItems] = useState([0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5));
  
  const sensors = useSensors(useSensor(MouseSensor), useSensor(TouchSensor));

  const content = [
    { 
      type: 'quiz', 
      hintImg: ASSETS.q1, 
      title: "Chapter I: The Spell", 
      q: "It's Leviosa, not Leviosar... What spell lifts objects into the air?", 
      a: "wingardium leviosa" 
    },
    { 
      type: 'quiz', 
      hintImg: ASSETS.q2, 
      title: "Chapter II: The Map", 
      q: "I solemnly swear that I am up to no good. Who are the makers of this map? (Name any one)", 
      a: "moony" // Accept Moony, Wormtail, Padfoot, or Prongs in logic below
    },
    { 
      type: 'quiz', 
      hintImg: ASSETS.q3, 
      title: "Chapter III: The Journey", 
      q: "To get to school, one must run straight at the wall between platforms 9 and...?", 
      a: "10" 
    },
    { 
      type: 'quiz', 
      hintImg: ASSETS.q4, 
      title: "Chapter IV: The House", 
      q: "Where dwell the brave at heart? (Name the House)", 
      a: "gryffindor" 
    },
    { 
      type: 'puzzle', 
      hintImg: ASSETS.puzzle, // Preview of the completed image
      title: "Chapter V: The Memory", 
      q: "Restore this memory to unlock the final chapter." 
    }
  ];

  const handleNext = () => {
    const currentQ = content[stage];
    // Simple check (you can add more complex logic for the Map question)
    if (answer.toLowerCase().includes(currentQ.a)) {
      setAnswer('');
      setStage(stage + 1);
    } else {
      alert("The page refuses to turn... Try again.");
    }
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      setItems((prev) => {
        const oldIndex = prev.indexOf(active.id);
        const newIndex = prev.indexOf(over.id);
        const newOrder = arrayMove(prev, oldIndex, newIndex);
        if (newOrder.every((val, i) => val === i)) setTimeout(() => setStage(5), 1000);
        return newOrder;
      });
    }
  };

  return (
    <div style={styles.background}>
      <AnimatePresence mode="wait">
        {stage <= 4 ? (
          <motion.div 
            key={stage}
            initial={{ rotateY: -90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: 90, opacity: 0 }}
            transition={{ duration: 0.8 }}
            style={styles.bookContainer}
          >
            {/* LEFT PAGE: HINT IMAGE */}
            <div style={styles.leftPage}>
              <img src={content[stage].hintImg} style={styles.imageHint} alt="Hint" />
              <div style={{ position: 'absolute', bottom: '20px', fontStyle: 'italic', opacity: 0.6 }}>
                Fig. {stage + 1}
              </div>
            </div>

            {/* RIGHT PAGE: INTERACTION */}
            <div style={styles.rightPage}>
              <h2 style={styles.chapterTitle}>{content[stage].title}</h2>
              <p style={styles.questionText}>{content[stage].q}</p>

              {content[stage].type === 'quiz' ? (
                <>
                  <input 
                    style={styles.input} 
                    value={answer} 
                    onChange={(e) => setAnswer(e.target.value)} 
                    placeholder="Write with your quill..."
                    onKeyPress={(e) => e.key === 'Enter' && handleNext()}
                  />
                  <button onClick={handleNext} style={{ marginTop: '20px', background: 'none', border: 'none', cursor: 'pointer' }}>
                    <Feather size={30} color="#8b4513" />
                  </button>
                </>
              ) : (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                  <SortableContext items={items} strategy={rectSortingStrategy}>
                    <div style={styles.grid}>
                      {items.map((id) => <SortableTile key={id} id={id} tilePos={id} />)}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{ ...styles.bookContainer, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}
          >
            <Sparkles size={50} color="#d4af37" />
            <h1 style={{ fontSize: '3rem', color: '#8b4513', margin: '20px 0' }}>The Final Chapter</h1>
            <p style={{ fontSize: '1.5rem', maxWidth: '600px', lineHeight: '1.6' }}>
              "You have solved the mysteries of the past, but the greatest adventure lies ahead."
            </p>
            <div style={{ margin: '40px', padding: '20px', border: '4px double #8b4513' }}>
              <h2 style={{ fontSize: '2.5rem' }}>I LOVE YOU, CUTIE</h2>
            </div>
            <Heart fill="#8b0000" color="#8b0000" size={40} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}