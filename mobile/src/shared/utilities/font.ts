import {Dimensions} from 'react-native' ;

const {width} = Dimensions.get('window');

export const scaleFont =(size : number) => {
    if(width < 350) return size -2 ;
    if(width < 400) return size -1 ;

    return size ;
}