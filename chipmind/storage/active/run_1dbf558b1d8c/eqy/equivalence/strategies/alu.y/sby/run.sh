STATUS=ERROR
sby -f alu.y.sby > /dev/null && STATUS=$(awk '{print $1}' alu.y/status)
echo $STATUS > status
case $STATUS in
    PASS)
        echo "Proved equivalence of partition 'alu.y' using strategy 'sby'"
    ;;
    FAIL)
        echo "Could not prove equivalence of partition 'alu.y' using strategy 'sby': partitions not equivalent"
    ;;
    UNKNOWN)
        echo "Could not prove equivalence of partition 'alu.y' using strategy 'sby': equivalence unknown"
    ;;
    TIMEOUT)
        echo "Could not prove equivalence of partition 'alu.y' using strategy 'sby': timeout"
    ;;
    *)
        cat alu.y/ERROR 2> /dev/null
        echo "Execution of strategy 'sby' on partition 'alu.y' encountered an error."
        echo "More details can be found in 'equivalence/strategies/alu.y/sby/alu.y/logfile.txt'."
        exit 1
    ;;
esac
exit 0

