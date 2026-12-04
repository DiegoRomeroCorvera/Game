import { Fragment } from "react/jsx-runtime";
import { Coordinate } from "../types/types";
import { StyleSheet, View } from "react-native";
import { Colors } from "../styles/colors";

interface SnakeProps {
    snake: Coordinate[];
}

export default function Snake ({snake}:SnakeProps) {
    return (
        <Fragment>
            {snake.map((segment:Coordinate,index:number) => {
                const segmentStyle = {
                    left: segment.x*10,
                    top: segment.y*10,
                }

                return <View key={index} style={ [styles.snake, segmentStyle] } />

            })}
        </Fragment>
    )
}

const styles = StyleSheet.create({
    snake: {
        width: 15,
        height: 15,
        borderRadius: 7,
        backgroundColor: Colors.primary,
        position: 'absolute'
    }
})