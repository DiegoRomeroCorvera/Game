import React, { useEffect, useState } from 'react'
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Colors } from '../styles/colors'
//import { PanGestureHandler } from 'react-native-gesture-handler';
import { GestureEventType, Bounds, Coordinate, Direction } from '../types/types';
import Snake from './Snake';
import { checkGameOver } from '../utils/checkGameOver';
import Food from './Food';
import { checkEatsFood } from '../utils/checkEatsFood';
import { randomFoodPosition } from '../utils/randomFoodPosition';
import Header from './Header';
import { usePanGesture , GestureDetector } from 'react-native-gesture-handler';

const SNAKE_INITIAL_POSITION = [{x:5,y:5}];
const FOOD_INITIAL_POSITION = {x:5, y:20};
const CELL_SIZE = 10; // must match Snake.tsx and Food.tsx
const SNAKE_SIZE = 15; // must match Snake.tsx
const BOARD_BORDER = 12;
const MOVE_INTERVAL = 50; // Ever 50ms
const SCORE_INCREMENT = 10;

export default function Game() {
    const [direction, setDirection] = useState<Direction>(Direction.Right);
    const [snake, setSnake] = useState<Coordinate[]>(SNAKE_INITIAL_POSITION);
    const [food, setFood] = useState<Coordinate>(FOOD_INITIAL_POSITION);
    const [isGameOver, setIsGameOver] = useState<boolean>(false);
    const [isPaused, setIsPaused] = useState<boolean>(false);
    const [score, setScore] = useState<number>(0);
    // null until the board has been measured on screen
    const [bounds, setBounds] = useState<Bounds | null>(null);

    useEffect( () => {
        if(!isGameOver && bounds) {
            const intervalId = setInterval( ()=> {
                !isPaused && moveSnake()
            }, MOVE_INTERVAL)
            return () => clearInterval(intervalId)
        }
    }, [snake, isGameOver, isPaused, bounds] )

    const moveSnake = () => {
        if (!bounds) return;

        const snakeHead = snake[0];
        const newHead = { ...snakeHead } // creating a copy

        switch(direction) {
            case Direction.Up: 
                newHead.y -=1;
                break;
            case Direction.Down:
                newHead.y +=1;
                break;
            case Direction.Left:
                newHead.x -=1;
                break;
            case Direction.Right:
                newHead.x +=1;
                break;
            default:
                break;
        }

        // game over? checked before drawing, so the head never leaves the board
        if (checkGameOver(newHead, bounds)) {
            setIsGameOver(true);
            return;
        }

        // if it eats
        // grow snake
        if(checkEatsFood(newHead, food, 2)) {
            setSnake([newHead, ...snake])
            //get another positions for the food
            setFood(randomFoodPosition(bounds.xMax, bounds.yMax))
            setScore(score + SCORE_INCREMENT);
        } else {
            setSnake([newHead, ...snake.slice(0,-1)]) // add the slice later ... 
        }
    }


    // fit the playable grid to the real size of the board on this screen
    const measureBoard = (event: LayoutChangeEvent) => {
        const { width, height } = event.nativeEvent.layout;
        const toLastCell = (size: number) =>
            Math.floor((size - BOARD_BORDER * 2 - SNAKE_SIZE) / CELL_SIZE);
        const next = { xMin: 0, xMax: toLastCell(width), yMin: 0, yMax: toLastCell(height) };
        setBounds(next);
        // move the food back inside if the board shrank
        setFood((current) =>
            checkGameOver(current, next) ? randomFoodPosition(next.xMax, next.yMax) : current
        );
    };

    const panGesture = usePanGesture({
        onUpdate: (event) => {
            // In v3, translationX and translationY are directly on `event` (not `event.nativeEvent`)
            //console.log(event)
            //console.log(event.nativeEvent)
            //const {translationX, translationY} = event.nativeEvent
            const translationX = event.translationX
            const translationY = event.translationY
            //console.log(translationX, translationY)

            if (Math.abs(translationX) > Math.abs(translationY)) {
                if(translationX > 0) {
                    setDirection(Direction.Right)
                } else {
                    setDirection(Direction.Left)
                }
            } else {
                if(translationY > 0 ) {
                    setDirection(Direction.Down)
                } else {
                    setDirection(Direction.Up)
                }
            }
        },
    });

    const pauseGame = () => {
        setIsPaused(!isPaused)
    }

    const reloadGame = () => {
        setSnake(SNAKE_INITIAL_POSITION);
        setFood(FOOD_INITIAL_POSITION);
        setIsGameOver(false);
        setScore(0);
        setDirection(Direction.Right);
        setIsPaused(false);
    };


    return (
        <GestureDetector gesture={panGesture}>
            <SafeAreaView style={styles.container}>
                <Header isPaused={isPaused} pauseGame={pauseGame} reloadGame={reloadGame}>
                    <Text
                        style={{
                            fontSize: 22,
                            fontWeight: "bold",
                            color: Colors.primary,
                            }}
                    >
                        {score}
                    </Text>
                </Header>
                <View style={styles.boundaries} onLayout={measureBoard}>
                    <Snake snake={snake}/>
                    <Food x={food.x} y={food.y}/>
                </View>
            </SafeAreaView>
        </GestureDetector>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.primary
    },
    boundaries: {
        flex:1,
        borderColor: Colors.primary,
        borderWidth: BOARD_BORDER,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        backgroundColor: Colors.background
    }
})


