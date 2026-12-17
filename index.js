const tictak = document.querySelector(".tictak")
const boxes = document.querySelectorAll(".box")
const tictau = document.querySelector(".tictau")
const restart = document.getElementById("restart")


// console.log(tictak)

let currentPlayer = 'X'

let count = 0;

let win =[
    [0,1,2],
    [3,4,5],
    [6,7,8],
    [0,3,6],
    [1,4,7],
    [2,5,8],
    [0,4,8],
    [2,4,6],
];

function startgame(e){

    if(e.target.className !== "tictak"){
        if(e.target.innerText===""){
            e.target.textContent = currentPlayer;
            count++;
            winner();
            currentPlayer = (currentPlayer === "X") ? "O": "X"
        }
    }
    if(count == 9){
        console.log('Match Draw')
        tictau.innerText = "match Draw"
        boxes.forEach((item)=>{
            item.classList.add("drawclass")
        })
    }
}

const gamestart = ()=>{
     tictak.addEventListener("click", startgame);
}

gamestart();

function winner(){
    // console.log(boxes[0].innerText)
    // console.log(boxes);
     win.forEach((item)=>{ 
        // let index0 = item[0]
        // let index1 = item[1]
        // let index2 = item[2]
    
     //console.log(index0, index1 ,index2)  
        let val0 = boxes[item[0]].innerText
        let val1 = boxes[item[1]].innerText
        let val2 = boxes[item[2]].innerText     
     
        //console.log(index0,val0,index1,val1,index2,val2)
        if(val0 !=="" && val1 !=="" && val2 !== ""){
             if (val0 === val1 && val0 ===val2 ){
                 boxes[item[0]].classList.add('winnerclass')
                 boxes[item[1]].classList.add('winnerclass')
                 boxes[item[2]].classList.add('winnerclass')
                 tictau.innerText = `winner is ${val0}`
                //console.log('winner is' ,val1 )
                tictak.removeEventListener('click',startgame)
                count=0
             }
        }
    })
    
}

restart.addEventListener('dblclick',()=>{
    tictau.innerText = "tic tac tau"
    
    boxes.forEach((item)=>{
        item.innerText = ''
        item.classList.remove('winnerclass')
        item.classList.remove("drawclass")
});
   
    currentPlayer = 'X'
    gamestart();
})
