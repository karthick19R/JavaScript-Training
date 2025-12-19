const { set } = require('lodash');
const readline = require('readline/promises');
const fs = require('fs').promises;
function print(res){
    console.log(res);
}
function printtype(res){
    console.log(typeof(res))
}
class jsonMessage{
     constructor(message,senderName,senderNumber,receiverNumber){
        this.name = senderName,
        this.number =senderNumber,
        this.receiverNumber = receiverNumber,
        this.message=message

    }
}

const rl = readline.createInterface({
    input : process.stdin,
    output : process.stdout
})

async function loadUsers(){
    try {
       // print("Inside loadusers")
        let data = await fs.readFile('user.json' ,'utf-8')
        //print("file reading completed")
        const users = JSON.parse(data);
       //print(users)
        //printtype(users)
        //print("Loadusers completed")
        return users;
    }catch(err) {
        print(err)
    }
}

async function login(users){
    try{
        print(users instanceof Array)
        printtype(users)
        console.log("==========Welcome to My Chat Application=============")
        console.log("Please Log in to Cotinue service")
        const phone = await rl.question("Enter your number :");
        const password = await rl.question("Enter password :");
        //print(users.find((u) => u.number === phone && u.password === password ))
        let cur = users.find((u) => u.number == phone && u.password == password )
        if(cur === undefined){
            print("login failed")
            throw "error in login";
             
        }
        //print("Login successfull")
        //rl.close();
        //console.clear()
        return cur;
    }
    catch(err){
        print("login caused error" , err)
        throw "error in login"
    }
}

async function loadmessage(){
    try{
        let mssg = await fs.readFile('message.json','utf-8')
        mssg = JSON.parse(mssg)
        return mssg
    }catch(err){
        print(err)
    }
}

async function getContact(usr,message){
    try{
         print("Inside get contact")
        // print("All Message Completed")
        // let con1 = message.filter((obj) => 
        //     (obj.number === usr.number ));
        // print(con1);
        // print("user number check")
        // let con2 = message.filter((obj) => 
        //     (obj.receiverNumber ===usr.number ));
        // print(con2);
        // print("Receiver number check")
        let con = message.filter((obj) => 
            (obj.number === usr.number || obj.receiverNumber ===usr.number ));
        //print(con);
        //print("Combine and final value")

        //trying to get contact numbers
        
        let contNum = new Set(con.map((obj) => {
            if(obj.number === usr.number){return obj.receiverNumber}
            return obj.number
        }))
        //let res = new set(contNum);
        print(contNum)
        print(Object.prototype.toString.call(contNum))
        //console.clear()
        return contNum;
    }catch(err){
        print("Error occured in getcontact function")
    }
}
async function showcontact(con){
    try{
        console.clear();
        let contact = [...con]
        contact.forEach((value,index) => {
            const conName = 
            print(`${index+1} . Message ${value}`)
        });
        let chat = await rl.question("Who you wan to chat (Enter serial number)");
        //print()
        if(chat === "logout"){
            return "logout"
        }
        return contact[chat-1];
    }catch(err){
        console.log("Error in show content",err)
    }
}
async function personalchat(chosen , messages,curUser){
    try{
        //console.clear()
        // print("Chosen")
        // print(chosen)
        // print("Message")
        // print(messages)
        // print("Current user")
        // print(curUser)
        print("Trying to get messages for personal chat")
        let perMess =  messages.filter((e) => 
            {return (e.number === curUser.number && e.receiverNumber === chosen) ||
                (e.number === chosen && e.receiverNumber === curUser.number)

        })
        print()
        perMess.forEach((obj)=>{
            print(`${obj.name} :  ${obj.message}`)
        })
        let decide = await rl.question("Enter a Message or exit");
        // if(decide === "exit"){
        //     return "false";
        // }
       // print(perMess)
       return decide;
    }catch(err){
        print("error in personalchat",err)
    }
}
async function addmessage(chat,chosen,curUser){
    try{
        let obj = new jsonMessage(chat,curUser.name,curUser.number,chosen)
        const w = await fs.readFile('message.json','utf-8')
        const arr = JSON.parse(w)
        arr.push(obj);
        await fs.writeFile('message.json',JSON.stringify(arr,0,4))
    }catch(err){
        print("Error in addmessage " , err)
    }
}

async function main(){
try{
    let users = await loadUsers();
    let curUser = await login(users);
    let message = await loadmessage();
    let contact = await getContact(curUser,message);
    let mainflag = true;
    while(mainflag){
    let chosen = await showcontact(contact);
    if(chosen === "logout"){mainflag = false}
    else{
    let flag = true;
    while(flag){
        console.clear()
        let message = await loadmessage();
        let chat = await personalchat(chosen,message,curUser);
        if(chat === "exit"){flag = false}
        else{
        await addmessage(chat,chosen,curUser)}
    }
}
    
}

    // print(curUser)
   // print(Object.prototype.toString.call(curUser))
    
   
    }catch(err){
    print("error in main function");
}finally{
 rl.close();
}
}

main()
