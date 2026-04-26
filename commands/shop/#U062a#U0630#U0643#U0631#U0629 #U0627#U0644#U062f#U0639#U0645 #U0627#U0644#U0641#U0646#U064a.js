const cron = require('node-cron');
const { Intents, Collection, Client, GuildMember, MessageActionRow, WebhookClient, MessagePayload, GatewayIntentBits, MessageSelectMenu, Modal, MessageEmbed, MessageButton, MessageAttachment, Permissions, TextInputComponent } = require('discord.js');
const { client, db, TC, dbTickets, settings } = require('../../index');

cron.schedule('* * * * *', async () => {
    const now = new Date();
    const egyptTime = now.getUTCHours() + 2;
    
    const schedule = await TC.get('buyShopSchedule') || { start: 17, end: 21 }; 
    const isActive = !(egyptTime >= schedule.start && egyptTime < schedule.end);
    
    await TC.set('buyShopActive', isActive); 
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isSelectMenu()) return;
    if (interaction.customId == 'open_Ticket') {
        const selectedValue = interaction.values[0];
        if (selectedValue == 'TicketSupport') {

            await interaction.deferReply({ ephemeral: true });
            await interaction.message.edit({ components: interaction.message.components });
            const data = await db.get(`BlackList`);
            const ex = await data?.find((t) => t.userid == interaction.user.id && t.type == 'تكت');
            if (ex) return await interaction.editReply({ content: `**لديك بلاك ليست تكت , لا يمكنك انشاء تذكره | ❌**` });

            const DataCount = await TC.get(`Supp`);
            const DataTicket = await dbTickets.get(`Tickets_Support`);
            const ExitTicket = DataTicket?.find((t) => t.userid == interaction.user.id);

            if (ExitTicket && ExitTicket.type == 'open') {
                return await interaction.editReply({ content: `**لديك تذكرة بالفعل يجب إغلاقها أولا <#${ExitTicket.Ticket}> | 😅**` });
            }

            await interaction.editReply({ content: `**جاري انشاء التذكرة الان | 🥰**` });

            const Ticket = await interaction.guild.channels.create(`support-${DataCount.count || 1}`, {
                type: 'GUILD_TEXT',
                parent: settings.CetagryTicket.support,
                permissionOverwrites: [
                    {
                        id: interaction.guild.roles.everyone.id,
                        deny: 'VIEW_CHANNEL',
                    },
                    {
                        id: interaction.user.id,
                        allow: ['VIEW_CHANNEL', 'SEND_MESSAGES', 'ATTACH_FILES']
                    },
                    {
                        id: settings.Admins.DiscordStaff,
                        allow: ['VIEW_CHANNEL', 'SEND_MESSAGES', 'ATTACH_FILES']
                    }
                ]
            });

            if (DataCount) {
                DataCount.count++;
                await TC.set(`Supp`, DataCount);
            } else {
                await TC.set(`Supp`, {
                    count: 1
                });
            }

            const Emmed = new MessageEmbed()
                .setColor(settings.لون_الامبيد)
                .setAuthor(interaction.guild.name, interaction.guild.iconURL({ dynamic: true }))
                .setFooter(interaction.guild.name, interaction.guild.iconURL({ dynamic: true }))
                .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
                .setImage('https://media.discordapp.net/attachments/1207553954515255327/1207598850710183936/18.png?ex=65e03b12&is=65cdc612&hm=6e8f4bf5c803316aa65173a5e118f19496dfcf35e0e5f57bd597e1d57d9e6be0&=&format=webp&quality=lossless&width=1919&height=599')
                .setDescription(`اهلا بك في تذكرة الدعم الفني الخاصة بـ سيرفر Haland S\n

من خلال الدعم يمكنك حل جميع مشاكلك التي تواجهك  بالسيرفر

- لـ شراء ' رتب - اعلانات - منشورات - رومات خاصة ' :
" يمكنك الاختيار من القائمة الموضحة بالاسفل "

- سوف نأتي اليك باقرب وقت ممكن , يرجى منك عدم الازعاج بالمنشن`);

            const Buttons = new MessageActionRow().addComponents(
                new MessageButton()
                    .setCustomId('AdminsHelp')
                    .setLabel('مساعد الادارة')
                    .setStyle('SECONDARY'),

                new MessageButton()
                    .setCustomId('ClaimTicket')
                    .setLabel('استلام التذكرة')
                    .setStyle('SECONDARY'),

                new MessageButton()
                    .setCustomId('CloseTicket')
                    .setLabel('احذف التذكرة')
                    .setStyle('DANGER'),
            );

            const row = new MessageActionRow()
                .addComponents(
                    new MessageSelectMenu()
                        .setCustomId('select_Ticket')
                        .setPlaceholder('اقدر اساعدك ف حاجه يباشا ؟')
                        .addOptions([
                            {
                                label: 'ازاي ابيع منتجات ف اللورد',
                                value: 'ازاي ابيع منتجات ف ريدبول؟',
                            },
                            {
                                label: 'في حد نصب عليا',
                                value: 'في حد نصب عليا',
                            },
                            {
                                label: 'ليه المنشور بتاعي بيتحذف ؟',
                                value: 'لي المنشور بتاعي بيتحذف ؟',
                            },
                            {
                                label: 'ايه سبب سحب الرتبة ؟',
                                value: 'اي سبب سحب الرتبة ؟',
                            },
                        ]),
                );

            await dbTickets.push(`Tickets_Support`, {
                userid: interaction.user.id,
                time: `<t:${Math.floor(Date.now() / 1000)}:R>`,
                claim: null,
                transcrept: null,
                Buys: null,
                NameTicket: Ticket.name,
                Ticket: Ticket.id,
                type: 'open',
            });

            await Ticket.send({ content: `${interaction.user} || <@&${settings.Admins.DiscordStaff}>`, embeds: [Emmed], components: [Buttons, row] });

            const isBuyShopActive = await TC.get('buyShopActive') ?? true;

            if (isBuyShopActive) {
                const BuyEmbed = new MessageEmbed()
                    .setColor(settings.لون_الامبيد)
                    .setDescription(`**يرجى تحديد هدف فتح التذكرة من خلال الازرار بالاسفل ادناه وسوف تجد شرح كل خيار بالاسفل
- الشراء التلقائي
لـ شراء الرتب - الاعلانات - المنشورات - الرومات الخاصة
- مشكلة / استفسار
للاستفسار عن شيء يخص الخادم او لطرح مشكلة معينة  في الخادم يرجى كتاباتها في التكت وسيتم الرد عليك في اسرع وقت**`);

                const BuyButton = new MessageActionRow().addComponents(
                    new MessageButton()
                        .setCustomId('BuyShop')
                        .setLabel('الشراء')
                        .setStyle('SUCCESS')
                        .setEmoji('🛒')
                );

                await Ticket.send({ embeds: [BuyEmbed], components: [BuyButton] });
            }

            await interaction.editReply({ content: `**تم انشاء التذكرة بنجاح ${Ticket} | ✅**` });
        }
    }

    if (interaction.isButton() && interaction.customId === 'BuyShop') {
        await interaction.deferReply({ ephemeral: true });

        const ticketData = await dbTickets.get(`Tickets_Support`);
        const currentTicket = ticketData.find((t) => t.Ticket === interaction.channel.id);

        if (!currentTicket) {
            return await interaction.editReply({ content: '**التذكرة غير موجودة في قاعدة البيانات | ❌**' });
        }

        if (currentTicket.BuyShopPressed) {
            return await interaction.editReply({ content: '**تم الضغط على زر الشراء مسبقًا | ❌**' });
        }

        currentTicket.BuyShopPressed = true;
        await dbTickets.set(`Tickets_Support`, ticketData);

        const updatedBuyButton = new MessageActionRow().addComponents(
            new MessageButton()
                .setCustomId('BuyShop')
                .setLabel('الشراء')
                .setStyle('SECONDARY') 
                .setDisabled(true) 
        );

        await interaction.update({ components: [updatedBuyButton] }); 

        await interaction.editReply({ content: '**تمت عملية الشراء بنجاح | ✅**' });
    }
});

client.on('messageCreate', async message => {
    if (message.content.toLowerCase() === '$set' && message.member.permissions.has('ADMINISTRATOR')) {
        await message.reply('**عايز الشراء يشتغل الساعه كام بتوقيت مصر؟ (أدخل رقم بين 0-23)**');
        
        const startCollector = message.channel.createMessageCollector({ 
            time: 60000,
            filter: m => m.author.id === message.author.id 
        });

        startCollector.on('collect', async startMsg => {
            const startHour = parseInt(startMsg.content);
            
            if (isNaN(startHour)) {
                await message.reply('**يجب إدخال رقم صحيح!**');
                return startCollector.stop();
            }

            await message.reply('**عايزه يقفل امتى بتوقيت مصر؟ (أدخل رقم بين 0-23)**');
            
            const endCollector = message.channel.createMessageCollector({ 
                time: 60000,
                filter: m => m.author.id === message.author.id 
            });

            endCollector.on('collect', async endMsg => {
                const endHour = parseInt(endMsg.content);
                
                if (isNaN(endHour)) {
                    await message.reply('**يجب إدخال رقم صحيح!**');
                    return endCollector.stop();
                }

                await TC.set('buyShopSchedule', { 
                    start: startHour, 
                    end: endHour 
                });

                await message.reply(`**تم التعيين بنجاح!\n- وقت التشغيل: ${startHour}:00\n- وقت الإيقاف: ${endHour}:00**`);
                endCollector.stop();
            });

            startCollector.stop();
        });
    }
});