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
class users{
    constructor(name,number,password){
        this.name= name,
        this.number = number,
        this.password = password
    }
     newuser  (name,number,password){
        return users(name,number,password)
    }
}

const rl = readline.createInterface({
    input : process.stdin,
    output : process.stdout
})

async function loadUsers(){
    try {
        let data = await fs.readFile('user.json' ,'utf-8')
        const users = JSON.parse(data);
        return users;
    }catch(err) {
        print(err)
    }
}

async function login(users){
    try{
        console.log("========== Welcome to My Chat Application =============")
        s_flag = true;
        while(s_flag){
            const action = await rl.question("(Sign In or Sign Up) : ");
            if (action === "Sign In"){
                s_flag = false
            }else if (action === "Sign Up"){
                await adduser()
            }
            else{
                throw "Invalid Option"
            }
        }
        console.log("Please Log in to Cotinue service")
        const phone = await rl.question("Enter your number : ");
        const password = await rl.question("Enter password : ");
        users = await loadUsers();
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

async function adduser(){
    const name = await rl.question("Enter your name :");
    const phone = await rl.question("Enter your number :");
    const password = await rl.question("Enter password :");
    let obj = new users(name,phone,password);
    let data = await fs.readFile('user.json','utf-8');
    let P_Data = JSON.parse(data);
    let isuser = P_Data.find(u => (u.number === phone))
  // print("Inside Add user")
    //print(isuser)
    if(isuser === undefined){
        P_Data.push(obj);
        await fs.writeFile('user.json',JSON.stringify(P_Data,0,4));
        print("User aded successfully")
    }else
    {
        print("User Already exists")
    }
    
}
async function loadmessage(){
    try{
        let mssg = await fs.readFile('message.json','utf-8')
        mssg = JSON.parse(mssg)
        return mssg
    }catch(err){
        print(err)
        throw " error in message loading"
    }
}

async function getContact(usr,message){
    try{
         print("Inside get contact")
        let con = message.filter((obj) => 
            (obj.number === usr.number || obj.receiverNumber ===usr.number ));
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
        let chat = await rl.question("(Who you wan to chat (Enter serial number) or New for new chat) : ");
        //print()
        if(chat === "logout"){
            return "logout"
        }
        else if(chat == "New"){
            let newUser  = await rl.question("(Enter new Number) : ");
            print(newUser)
            return newUser;
        }
        return contact[chat-1];
    }catch(err){
        console.log("Error in show content",err)
    }
}
async function personalchat(chosen , messages,curUser){
    try{
        console.clear()
        print(`Entered personal chat with ${chosen}`)
        let users = await loadUsers();
        let chosenUser = users.find(u => chosen === u.number)
        if(chosenUser){
            throw "New User not found"
        }
        let perMess =  messages.filter((e) => 
            {return (e.number === curUser.number && e.receiverNumber === chosen) ||
                (e.number === chosen && e.receiverNumber === curUser.number)

        })
        //print()
        perMess.forEach((obj)=>{
            print(`${obj.name} :  ${obj.message}`)
        })
        let decide = await rl.question("(Enter a Message or exit ) : ");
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
    let mainflag = true;
    while(mainflag){
    let message = await loadmessage();
    let contact = await getContact(curUser,message);
    let chosen = await showcontact(contact);
    if(chosen === "logout"){mainflag = false}
    else{
    let flag = true;
    while(flag){
        //console.clear()
        let newmessage = await loadmessage();
        print(chosen)
        let chat = await personalchat(chosen,newmessage,curUser);
        if(chat === "exit"){flag = false}
        else{
        await addmessage(chat,chosen,curUser)}
    }
}
    
}

    }catch(err){
    print("error in main function");
}finally{
 rl.close();
}
}

main()
