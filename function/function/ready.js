
module.exports = (client, chalk) => {
    client.on('ready', async () => {
     console.log(chalk.yellow(`${client.user.tag} is ready`));
     client.user.setPresence({
         status: 'dnd', 
         activities: [{
             name: 'allord on top',
             type: 'streaming' 
         }]
     });
 }); 
 }