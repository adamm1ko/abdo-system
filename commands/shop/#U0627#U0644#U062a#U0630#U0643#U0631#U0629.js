const { Intents, Collection, Client, GuildMember, MessageActionRow, WebhookClient,MessagePayload, GatewayIntentBits, MessageSelectMenu, Modal, MessageEmbed,MessageButton, MessageAttachment, Permissions, TextInputComponent} = require('discord.js');
const { client, db , settings} = require('../../index');

client.on('messageCreate', message => {
    if (message.content == settings.prefix + 'setup-ticket'){
        if (!settings.Owners.includes(message.author.id)) return 

        const Emmed = new MessageEmbed()
        .setColor(settings.لون_الامبيد)
        .setAuthor(message.guild.name , message.guild.iconURL({dynamic : true}))
        .setFooter(message.guild.name , message.guild.iconURL({dynamic : true}))
        .setThumbnail( message.guild.iconURL({dynamic : true}))
        .setImage(settings.ServerInfo.Ticketimg)
        .setDescription(`**اذا عندك سؤال , عايز تشتري رتبة / اعلان / منشور مميز الخ.. اختار الدعم الفني
اذا حد نصبك اختار طلب مشهر
اذا عندك شكوى على حد من طاقم الادارة اختار شكاوي على طاقم الادارة
        
ملاحظات :
        
تفتح شكوى و تكون على حد مش من طاقم الادارة = مخالفة
استهبال بالتكتات = مخالفة
تفتح تكت ملهاش علاقة بالي عايزه , مثال : تفتح شكوى و عايز تشتري رتبة = مخالفة
        
المخالفة تختلف حسب الغلطة الي سويتها**`)

const row = new MessageActionRow()
.addComponents(
  new MessageSelectMenu()
  .setCustomId('open_Ticket')
  .setPlaceholder('حابب تفتح تكت ؟')
  .addOptions([
    {
    label: 'الدعم الفني',
    value: 'TicketSupport',
    }, 
    {
     label: 'شكوي على اداري',
     value: 'TicketTashher',
    }, 
  ]),
);

message.channel.send({embeds : [Emmed], components : [row]})


    }
})

