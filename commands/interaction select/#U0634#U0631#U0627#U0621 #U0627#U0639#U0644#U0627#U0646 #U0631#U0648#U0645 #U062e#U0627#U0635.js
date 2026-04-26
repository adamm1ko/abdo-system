const { 
    MessageActionRow, MessageSelectMenu, Modal, MessageEmbed, 
    MessageButton, TextInputComponent 
} = require('discord.js');
const { client, db, dbTickets, settings } = require('../../index');
const { createEmbed } = require('../../function/function/Embed');
const checkCredits = require('../../function/function/checkCredits');
const Config = require('../../config/prices');

const returnButton = new MessageActionRow().addComponents(
    new MessageButton()
        .setCustomId('ReturnToMainMenu')
        .setLabel('الرجوع للقائمة الرئيسية')
        .setStyle('DANGER')
);

client.on('interactionCreate', async interaction => {
    if (!interaction.isSelectMenu()) return;

    if (interaction.customId === 'select_Buy') {
        const selectedValue = interaction.values[0];
        if (selectedValue === 'Buy_Ads_Room') {
            const selectMenu = new MessageActionRow().addComponents(
                new MessageSelectMenu()
                    .setCustomId('select_Ads_Type')
                    .setPlaceholder('اختر نوع الإعلان')
                    .addOptions([
                        { label: 'إعلان إيفري', description: 'إعلان مع منشن @everyone', value: 'Buy_Ads_Every' },
                        { label: 'إعلان بدون منشن', description: 'إعلان بدون منشن', value: 'Buy_Ads_NoMention' },
                        { label: 'إعلان منشن هير', description: 'إعلان مع منشن @here', value: 'Buy_Ads_Here' },
                    ])
            );

            await interaction.update({ content: 'اختر نوع الإعلان:', components: [selectMenu, returnButton] });
        }
    }

    if (interaction.customId === 'select_Ads_Type') {
        const selectedAdType = interaction.values[0];
        const selectMenu = new MessageActionRow().addComponents(
            new MessageSelectMenu()
                .setCustomId('select_Ads_Gif')
                .setPlaceholder('هل تريد إضافة جيف؟')
                .addOptions([
                    { label: 'نعم أريد إضافة جيف', description: 'With_Gif', value: 'With_Gif' },
                    { label: 'لا لا أريد إضافة جيف', description: 'Without_Gif', value: 'Without_Gif' },
                ])
        );
        const embed = new MessageEmbed().setFooter({ text: selectedAdType });
        await interaction.update({ content: 'هل تريد إضافة جيف؟', embeds: [embed], components: [selectMenu, returnButton] });
    }

    if (interaction.customId === 'select_Ads_Gif') {
        const selectedValue = interaction.values[0];
        const withGif = selectedValue === 'With_Gif';

        const adType = interaction.message.embeds[0]?.footer?.text;
        if (!adType) {
            return interaction.reply({ content: 'حدث خطأ أثناء استرجاع نوع الإعلان، حاول مرة أخرى.', ephemeral: true });
        }

        let price;
        if (adType === 'Buy_Ads_Every') {
            price = withGif ? Config.ads.privteRoomWithGif : Config.ads.privteRoom;
        } else if (adType === 'Buy_Ads_NoMention') {
            price = withGif ? Config.ads.noMentionWithGif : Config.ads.noMention;
        } else if (adType === 'Buy_Ads_Here') {
            price = withGif ? Config.ads.hereMentionWithGif : Config.ads.hereMention;
        } else {
            price = Config.ads.privteRoom;
        }

        price = Number(price);
        if (isNaN(price)) {
            return interaction.reply({ content: 'السعر غير معرف بشكل صحيح، يرجى المحاولة مرة أخرى.', ephemeral: true });
        }

        const tax = Math.floor(price * (20 / 19) + 1);

        const options = {
            title: 'عملية شراء اعلان',
            image: null,
            color: settings.لون_الامبيد,
            description: `لأكمال عملية شراء الاعلان , يرجي نسخ الكود بالأسفل واتمام عملية التحويل\n\n\`\`\`#credit ${settings.BankID} ${tax}\`\`\``
        };

        const embed = createEmbed({
            interaction: interaction,
            title: options.title,
            image: options.image,
            color: options.color,
            description: options.description
        });

        await interaction.update({ embeds: [embed], components: [returnButton]});

        const options2 = {
            price: price,
            time: 60000,
            bank: settings.BankID,
            probot: settings.Probot,
        };

        const result = await checkCredits(interaction, options2.price, options2.time, options2.bank, options2.probot);

        if (result.success) {
            const DataTicket = await dbTickets.get(`Tickets_Support`);
            const ExitData = DataTicket?.find((t) => t.Ticket === interaction.channel.id);
            if (ExitData) {
                if (!ExitData.Buys) {
                    ExitData.Buys = `تم شراء اعلان ${adType} ${withGif ? 'مع جيف' : 'بدون جيف'}`;
                }
                await dbTickets.set(`Tickets_Support`, DataTicket);
            }

            const postButton = new MessageActionRow().addComponents(
                new MessageButton()
                    .setCustomId(`AdsPrivteroom|${adType}|${withGif ? 'WithGif' : 'WithoutGif'}`)
                    .setLabel(`اضغط هنا لنشر اعلانك`)
                    .setStyle('PRIMARY')
            );

            const oldEmbed = interaction.message.embeds[0]
                ? new MessageEmbed(interaction.message.embeds[0])
                : new MessageEmbed();
            oldEmbed.setDescription(`**- تمت عملية الشراء بنجاح ✅\n\n اضغط علي الزر بالأسفل لوضع اعلانك لكي يتم نشره**`);
            await interaction.editReply({
                embeds: [oldEmbed],
                components: [postButton],
            });

            const Log = await interaction.guild.channels.cache.get(settings.Rooms.LogPosts);
            if (Log) {
                const logEmbed = createEmbed({
                    interaction: interaction,
                    title: `عملية شراء اعلان ناجحة`,
                    image: null,
                    color: settings.لون_الامبيد,
                    description: `
- تم شراء اعلان ${adType} ${withGif ? 'مع جيف' : 'بدون جيف'} بنجاح.
- الشخص: ${interaction.user}
- السعر: ${price}
- الوقت: <t:${Math.floor(Date.now() / 1000)}:R>
`
                });
                await Log.send({ embeds: [logEmbed] });
            }

        } else {
            const oldEmbed = new MessageEmbed(interaction.message.embeds[0])
                .setDescription(`لقد انتهى الوقت، لا تقم بالتحويل ${interaction.user}`);
            await interaction.editReply({ embeds: [oldEmbed], components: [returnButton] });
        }
    }
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isButton()) return;

    if (interaction.customId === 'ReturnToMainMenu') {
        const mainMenu = new MessageActionRow().addComponents(
            new MessageSelectMenu()
                .setCustomId('select_Buy')
                .setPlaceholder('اختر العملية')
                .addOptions([
                    { label: 'شراء إعلان', description: 'شراء إعلان', value: 'Buy_Ads_Room' },
                ])
        );
        await interaction.update({ content: 'القائمة الرئيسية:', embeds: [], components: [mainMenu] });
    }

    if (interaction.customId.startsWith('AdsPrivteroom')) {
        const parts = interaction.customId.split('|');
        const adType = parts[1];
        const gifOption = parts[2];
        const modalCustomId = `adsModalEveryPrivteRoom|${adType}|${gifOption}`;

        const PostModal = new Modal()
            .setCustomId(modalCustomId)
            .setTitle('اتمام عملية نشر منشورك');

        const ThePost = new TextInputComponent()
            .setCustomId('ThePost')
            .setLabel("ما هو اعلانك ؟")
            .setPlaceholder('قم بوضع اعلانك دون وضع المنشن !')
            .setRequired(true)
            .setStyle('PARAGRAPH');

        const NamePrivteRoom = new TextInputComponent()
            .setCustomId('NamePrivteRoom')
            .setLabel("ما هو اسم الروم الخاص الذي تريده ؟")
            .setPlaceholder('قم بوضع اسم الروم !')
            .setRequired(true)
            .setStyle('PARAGRAPH');

        const firstActionRow = new MessageActionRow().addComponents(ThePost);
        const secondActionRow = new MessageActionRow().addComponents(NamePrivteRoom);

        PostModal.addComponents(firstActionRow, secondActionRow);

        await interaction.showModal(PostModal);
    }
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isModalSubmit()) return;
    if (interaction.customId.startsWith('adsModalEveryPrivteRoom')) {
        const parts = interaction.customId.split('|');
        const adType = parts[1];
        const gifOption = parts[2];
        const withGif = gifOption === 'WithGif';

        const ThePost = interaction.fields.getTextInputValue('ThePost');
        const NamePrivteRoom = interaction.fields.getTextInputValue('NamePrivteRoom');

        const ChannelAds = await interaction.guild.channels.create(NamePrivteRoom, {
            type: 'GUILD_TEXT',
            parent: settings.Rooms.CeatogryPrivteRoomad,
            permissionOverwrites: [
                {
                    id: interaction.guild.roles.everyone.id,
                    deny: ['SEND_MESSAGES', 'MANAGE_CHANNELS']
                }
            ]
        });

        if (adType === 'Buy_Ads_Every') {
            await ChannelAds.send({ content: `${ThePost}\n@everyone` });
        } else if (adType === 'Buy_Ads_Here') {
            await ChannelAds.send({ content: `${ThePost}\n@here` });
        } else {
            await ChannelAds.send({ content: `${ThePost}` });
        }

        if (withGif) {
            await ChannelAds.send(`-start ${ChannelAds} 3d 3 300k`);
        }

        setTimeout(() => {
            ChannelAds.send({ content: `**الاعلان دا مدفوع ونخلي مسؤليتنا من اي شي يصير بينكم**` });
            ChannelAds.send({ files: [settings.ServerInfo.line] });
        }, 2000);

        const options = {
            title: 'تم اكتمال عملية شراء اعلانك',
            image: null,
            color: settings.لون_الامبيد,
            description: `- تمت عملية شرائك لأعلان بنجاح\n- اعلانك نزل في رومك الخاص ${ChannelAds} ✅`
        };

        const embed = createEmbed({
            interaction: interaction,
            title: options.title,
            image: options.image,
            color: options.color,
            description: options.description
        });

        await interaction.update({ embeds: [embed], components: [returnButton] });
    }
});
